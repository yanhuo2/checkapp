import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection, In } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { CustomerEntity } from './entities/customer.entity';
import { OrderEntity } from './entities/order.entity';
import { ReviewEntity } from './entities/review.entity';
import { SummaryEntity } from './entities/summary.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { ReviewSummaryEntity } from './entities/review-summary.entity';
import { OrderSummaryEntity } from './entities/order-summary.entity';

export interface HospitalApiConfig {
  id: number;
  hospitalId: number;
  systemId: number;
  tag: string;
  name: string;
  apiTenantId: string;
  apiTenantUrl: string;
  apiClientId: string;
  apiClientSecret: string;
}

@Injectable()
export class MultiHospitalSyncService {
  private readonly logger = new Logger(MultiHospitalSyncService.name);
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2秒

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    @InjectRepository(SummaryEntity)
    private readonly summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(OrderReviewEntity)
    private readonly orderReviewRepository: Repository<OrderReviewEntity>,
    @InjectRepository(ReviewSummaryEntity)
    private readonly reviewSummaryRepository: Repository<ReviewSummaryEntity>,
    @InjectRepository(OrderSummaryEntity)
    private readonly orderSummaryRepository: Repository<OrderSummaryEntity>,
    private readonly connection: Connection,
  ) {}

  /**
   * 异步方法，重试特定的API请求
   */
  private async retryRequest<T>(fn: () => Promise<T>, retryCount = 0): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retryCount < this.maxRetries) {
        this.logger.warn(`请求失败，${this.retryDelay / 1000}秒后重试 (${retryCount + 1}/${this.maxRetries}): ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryRequest(fn, retryCount + 1);
      }
      throw error;
    }
  }

  /**
   * 获取所有启用的医院API配置
   */
  async getEnabledHospitalApis(): Promise<HospitalApiConfig[]> {
    try {
      const apiConfigs = await this.connection.query(`
        SELECT 
          ID as id,
          hospital_id as hospitalId,
          system_id as systemId,
          tag,
          name,
          api_tenant_id as apiTenantId,
          api_tenant_url as apiTenantUrl,
          api_client_id as apiClientId,
          api_client_secret as apiClientSecret
        FROM Hospital_System_Api
        WHERE is_enable = 1
      `);
      
      this.logger.log(`找到 ${apiConfigs.length} 个启用的医院API配置`);
      return apiConfigs;
    } catch (error) {
      this.logger.error(`获取医院API配置失败: ${error.message}`);
      throw new Error(`获取医院API配置失败: ${error.message}`);
    }
  }

  /**
   * 从一个医院API获取体检订单数据
   * @param apiConfig 医院API配置
   * @param startDate 开始日期（YYYY-MM-DD格式）
   * @param endDate 结束日期（YYYY-MM-DD格式）
   */
  async fetchOrdersFromHospital(
    apiConfig: HospitalApiConfig, 
    startDate: string, 
    endDate: string
  ): Promise<any[]> {
    const allOrders = [];
    let totalFetched = 0;
    let totalCount = 0;
    const batchSize = 1000; // 每次查询1000条
    let skipCount = 0;
    
    this.logger.log(`开始从${apiConfig.name}获取体检订单数据，时间范围: ${startDate} 至 ${endDate}`);
    
    do {
      try {
        // 构建请求URL
        const baseUrl = apiConfig.apiTenantUrl;
        if (!baseUrl) {
          this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
          break;
        }
        
        const url = `${baseUrl}/peis/core/public/openapi/order/list`;
        
        // 转换日期格式为ISO 8601，确保使用完整的24小时时间范围
        // 开始日期设置为当天的 00:00:00
        const startISO = new Date(`${startDate}T00:00:00.000Z`);
        // 结束日期设置为当天的 23:59:59.999
        const endISO = new Date(`${endDate}T23:59:59.999Z`);
        
        this.logger.debug(`时间范围: 开始=${startISO.toISOString()}, 结束=${endISO.toISOString()}`);
        
        // 设置请求体
        const requestBody = {
          maxResultCount: batchSize,
          skipCount: skipCount,
          startDateTime: startISO.toISOString(),
          endDateTime: endISO.toISOString()
        };
        
        // 设置请求头
        const headers = {
          'Content-Type': 'application/json'
        };
        
        if (apiConfig.apiTenantId) {
          headers['Cookie'] = `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`;
        }
        
        this.logger.debug(`请求地址: ${url}`);
        this.logger.debug(`请求参数: ${JSON.stringify(requestBody)}`);
        
        // 发送请求
        const response = await this.retryRequest(() => 
          firstValueFrom(
            this.httpService.post(url, requestBody, { headers })
          )
        );
        
        // 处理响应
        const responseData = response.data;
        if (!responseData || !responseData.items) {
          this.logger.error(`从${apiConfig.name}获取数据时返回无效响应`);
          break;
        }
        
        const items = responseData.items;
        totalCount = responseData.totalCount || 0;
        
        if (items.length === 0) {
          this.logger.warn(`从${apiConfig.name}获取数据返回0条记录`);
          break;
        }
        
        // 记录批次情况
        this.logger.log(`已获取 ${items.length} 条记录，总计 ${totalCount} 条，已处理 ${totalFetched} 条`);
        
        // 将获取的数据添加到结果数组中
        allOrders.push(...items);
        
        // 更新进度
        totalFetched += items.length;
        skipCount += items.length;
        
        // 如果获取的数据量小于批次大小，表示已经获取完毕
        if (items.length < batchSize) {
          break;
        }
      } catch (error) {
        this.logger.error(`从${apiConfig.name}获取数据失败: ${error.message}`);
        break;
      }
    } while (totalFetched < totalCount);
    
    this.logger.log(`从${apiConfig.name}获取数据完成，共获取 ${allOrders.length} 条记录`);
    return allOrders;
  }

  /**
   * 获取订单详情信息
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async fetchOrderDetail(orderId: string, apiConfig: HospitalApiConfig): Promise<any> {
    try {
      // 构建请求URL
      const baseUrl = apiConfig.apiTenantUrl;
      if (!baseUrl) {
        this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
        return null;
      }
      
      const url = `${baseUrl}/peis/core/public/openapi/order/get?id=${orderId}`;
      
      // 设置请求头
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (apiConfig.apiTenantId) {
        headers['Cookie'] = `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`;
      }
      
      this.logger.debug(`请求订单详情，URL: ${url}`);
      
      // 发送请求
      const response = await this.retryRequest(() => 
        firstValueFrom(
          this.httpService.get(url, { headers })
        )
      );
      
      // 处理响应
      const orderDetail = response.data;
      if (!orderDetail) {
        this.logger.error(`获取订单 ${orderId} 详情时返回无效响应`);
        return null;
      }
      
      this.logger.debug(`成功获取订单 ${orderId} 详情，包含 ${orderDetail.summaries?.length || 0} 个摘要和 ${orderDetail.exams?.length || 0} 个检查项目`);
      return orderDetail;
    } catch (error) {
      this.logger.error(`获取订单 ${orderId} 详情失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 保存摘要信息并建立订单与摘要之间的关联
   * @param orderDetail 订单详情
   * @param apiConfig 医院API配置
   */
  async saveOrderSummaries(orderDetail: any, apiConfig: HospitalApiConfig): Promise<void> {
    if (!orderDetail || !orderDetail.id || !orderDetail.summaries || orderDetail.summaries.length === 0) {
      this.logger.warn(`订单详情中无摘要信息，跳过保存`);
      return;
    }
    
    const orderId = orderDetail.id;
    const summaries = orderDetail.summaries;
    
    this.logger.log(`开始保存订单 ${orderId} 的 ${summaries.length} 条摘要信息`);
    
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      let savedCount = 0;
      let updatedCount = 0;
      let associationCount = 0;
      
      for (const summary of summaries) {
        try {
          // 生成唯一的摘要ID
          const summaryId = summary.id || `${orderId}-${Buffer.from(summary.diagnosisName).toString('base64').substring(0, 20)}`;
          
          // 先尝试通过ID查找摘要
          let existingSummary = await queryRunner.manager.findOne(SummaryEntity, {
            where: { summaryID: summaryId }
          });
          
          // 如果通过ID找不到，再通过诊断名称查找
          if (!existingSummary) {
            existingSummary = await queryRunner.manager.findOne(SummaryEntity, {
              where: { diagnosisName: summary.diagnosisName }
            });
          }
          
          // 如果摘要不存在，创建新摘要
          if (!existingSummary) {
            existingSummary = queryRunner.manager.create(SummaryEntity, {
              summaryID: summaryId,
              diagnosisCode: summary.diagnosisName, // 使用诊断名称作为诊断代码
              diagnosisName: summary.diagnosisName,
              summaryAdvise: summary.summaryAdvise || '',
              consultAdvise: summary.consultAdvise || '',
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(SummaryEntity, existingSummary);
            this.logger.debug(`创建新摘要: ${summaryId}, ${summary.diagnosisName}`);
            savedCount++;
          } else {
            // 更新现有摘要 - 确保更新所有相关字段
            existingSummary.diagnosisCode = summary.diagnosisName;
            existingSummary.diagnosisName = summary.diagnosisName;
            existingSummary.summaryAdvise = summary.summaryAdvise || existingSummary.summaryAdvise || '';
            existingSummary.consultAdvise = summary.consultAdvise || existingSummary.consultAdvise || '';
            existingSummary.hospital_id = apiConfig.hospitalId;
            existingSummary.system_id = apiConfig.systemId;
            existingSummary.apiId = apiConfig.id;
            
            await queryRunner.manager.save(SummaryEntity, existingSummary);
            this.logger.debug(`更新现有摘要: ${existingSummary.summaryID}, ${summary.diagnosisName}`);
            updatedCount++;
          }
          
          // 建立订单和摘要之间的关联
          const summaryIdToUse = existingSummary.summaryID;
          
          // 检查关联是否已存在
          let orderSummary = await queryRunner.manager.findOne(OrderSummaryEntity, {
            where: {
              OrderID: orderId,
              SummaryID: summaryIdToUse
            }
          });
          
          // 如果关联不存在，创建新关联
          if (!orderSummary) {
            orderSummary = queryRunner.manager.create(OrderSummaryEntity, {
              OrderID: orderId,
              SummaryID: summaryIdToUse,
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(OrderSummaryEntity, orderSummary);
            this.logger.debug(`创建订单和摘要关联: OrderID=${orderId}, SummaryID=${summaryIdToUse}`);
            associationCount++;
          } else {
            // 更新关联记录的来源信息
            orderSummary.hospital_id = apiConfig.hospitalId;
            orderSummary.system_id = apiConfig.systemId;
            orderSummary.apiId = apiConfig.id;
            
            await queryRunner.manager.save(OrderSummaryEntity, orderSummary);
            this.logger.debug(`更新订单和摘要关联: OrderID=${orderId}, SummaryID=${summaryIdToUse}`);
          }
        } catch (error) {
          this.logger.error(`处理摘要时出错: ${error.message}`);
        }
      }
      
      // 提交事务
      await queryRunner.commitTransaction();
      
      this.logger.log(`保存摘要数据完成: 新增 ${savedCount} 条, 更新 ${updatedCount} 条, 关联 ${associationCount} 条`);
    } catch (error) {
      // 回滚事务
      await queryRunner.rollbackTransaction();
      this.logger.error(`保存摘要数据失败，事务已回滚: ${error.message}`);
      throw error;
    } finally {
      // 释放连接
      await queryRunner.release();
    }
  }

  /**
   * 将体检订单数据保存到数据库
   * @param orders 体检订单数据
   * @param apiConfig 医院API配置
   */
  async saveOrdersToDatabase(orders: any[], apiConfig: HospitalApiConfig): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      let savedCount = 0;
      let updatedCount = 0;
      let errorCount = 0;
      let orderDetailCount = 0;
      
      this.logger.log(`开始保存${apiConfig.name}的 ${orders.length} 条体检订单数据到数据库`);
      
      for (const order of orders) {
        try {
          // 解析订单数据
          const customerId = order.customerIdentity?.idNumber;
          const customerName = order.customerName;
          const customerPhone = order.contactPhone;
          const customerGender = order.customerGender;
          const customerDob = order.customerDob;
          const orderId = order.id;
          const orderCode = order.code;
          const orderTime = order.completedDateTime;
          const orderType = order.orderType;
          const checkGroupId = order.companyId || order.checkGroupId || ''; // 获取团检组ID
          const checkGroupName = order.companyName || order.checkGroupName || ''; // 获取团检组名称
          
          // 验证必要字段
          if (!customerId) {
            this.logger.warn(`订单缺少客户ID，跳过: ${JSON.stringify(order)}`);
            errorCount++;
            continue;
          }

          // 检查客户是否已存在
          let customer = await queryRunner.manager.findOne(CustomerEntity, {
            where: { customer_id: customerId }
          });
          
          // 如果客户不存在，创建新客户
          if (!customer) {
            customer = queryRunner.manager.create(CustomerEntity, {
              customer_id: customerId,
              name: customerName || '',
              phone: customerPhone || '',
              gender: customerGender || '',
              birthday: customerDob ? new Date(customerDob) : null,
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId
            });
            
            await queryRunner.manager.save(CustomerEntity, customer);
            this.logger.debug(`创建新客户: ${customerId}, ${customerName}`);
          } else {
            // 更新现有客户信息
            if (customerName) customer.name = customerName;
            if (customerPhone) customer.phone = customerPhone;
            if (customerGender) customer.gender = customerGender;
            if (customerDob) customer.birthday = new Date(customerDob);
            
            await queryRunner.manager.save(CustomerEntity, customer);
            this.logger.debug(`更新现有客户: ${customerId}, ${customerName}`);
          }
          
          // 检查订单是否已存在
          let existingOrder = await queryRunner.manager.findOne(OrderEntity, {
            where: { OrderID: orderId }
          });
          
          let isNewOrder = false;
          
          if (!existingOrder) {
            // 创建新订单
            const newOrder = queryRunner.manager.create(OrderEntity, {
              OrderID: orderId,
              UserID: customerId,
              Order_Code: orderCode || '',
              Order_Time: orderTime ? new Date(orderTime) : new Date(),
              Order_Type: orderType || '',
              Check_Group_ID: checkGroupId,
              Check_Group_Name: checkGroupName,
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            // 确保api_id字段正确设置
            this.logger.debug(`设置api_id=${apiConfig.id}，hospital_id=${apiConfig.hospitalId}，system_id=${apiConfig.systemId}`);
            
            await queryRunner.manager.save(OrderEntity, newOrder);
            this.logger.debug(`创建新订单: ${orderId}, ${orderCode}, api_id=${apiConfig.id}, 团检组=${checkGroupName}`);
            savedCount++;
            isNewOrder = true;
          } else {
            // 更新现有订单
            if (orderCode) existingOrder.Order_Code = orderCode;
            if (orderTime) existingOrder.Order_Time = new Date(orderTime);
            if (orderType) existingOrder.Order_Type = orderType;
            if (checkGroupId) existingOrder.Check_Group_ID = checkGroupId;
            if (checkGroupName) existingOrder.Check_Group_Name = checkGroupName;
            
            // 确保api_id字段正确设置
            existingOrder.apiId = apiConfig.id;
            existingOrder.hospital_id = apiConfig.hospitalId;
            existingOrder.system_id = apiConfig.systemId;
            
            this.logger.debug(`更新订单的api_id=${apiConfig.id}，hospital_id=${apiConfig.hospitalId}，system_id=${apiConfig.systemId}`);
            
            await queryRunner.manager.save(OrderEntity, existingOrder);
            this.logger.debug(`更新现有订单: ${orderId}, ${orderCode}, api_id=${apiConfig.id}`);
            updatedCount++;
          }
          
          // 提交当前事务，确保订单信息已保存
          await queryRunner.commitTransaction();
          
          // 对所有订单（新订单和更新的订单）都获取详情和摘要
          try {
            // 获取订单详情
            this.logger.debug(`开始获取订单 ${orderId} 的详情信息`);
            const orderDetail = await this.fetchOrderDetail(orderId, apiConfig);
            
            if (orderDetail && orderDetail.summaries && orderDetail.summaries.length > 0) {
              // 保存摘要信息
              await this.saveOrderSummaries(orderDetail, apiConfig);
              orderDetailCount++;
            } else {
              this.logger.warn(`订单 ${orderId} 无摘要信息或获取详情失败`);
            }
            
            // 获取并保存报告信息
            const reportSaved = await this.saveReportInfo(orderId, apiConfig);
            if (reportSaved) {
              this.logger.debug(`订单 ${orderId} 的报告信息保存成功`);
            }
          } catch (detailError) {
            this.logger.error(`获取或保存订单 ${orderId} 详情时出错: ${detailError.message}`);
          }
          
          // 开始新的事务，用于处理下一个订单
          await queryRunner.startTransaction();
          
        } catch (err) {
          this.logger.error(`处理订单时出错: ${err.message}`);
          errorCount++;
        }
      }
      
      // 如果有活动的事务，提交它
      if (queryRunner.isTransactionActive) {
        await queryRunner.commitTransaction();
      }
      
      this.logger.log(`保存数据完成: 新增 ${savedCount} 条, 更新 ${updatedCount} 条, 错误 ${errorCount} 条, 获取详情 ${orderDetailCount} 条`);
    } catch (error) {
      // 回滚事务
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      this.logger.error(`保存数据失败，事务已回滚: ${error.message}`);
      throw error;
    } finally {
      // 释放连接
      await queryRunner.release();
    }
  }
  
  /**
   * 同步指定时间范围内的所有医院体检数据
   * @param startDate 开始日期（YYYY-MM-DD格式）
   * @param endDate 结束日期（YYYY-MM-DD格式）
   */
  async syncAllHospitalsData(startDate: string, endDate: string): Promise<any> {
    const results = {
      totalHospitals: 0,
      successHospitals: 0,
      failedHospitals: 0,
      totalOrders: 0,
      details: []
    };
    
    try {
      // 获取所有启用的医院API配置
      const apiConfigs = await this.getEnabledHospitalApis();
      results.totalHospitals = apiConfigs.length;
      
      if (apiConfigs.length === 0) {
        this.logger.warn('没有找到启用的医院API配置');
        return results;
      }
      
      // 逐个处理每个医院
      for (const apiConfig of apiConfigs) {
        try {
          this.logger.log(`开始处理医院: ${apiConfig.name}`);
          
          // 获取体检订单数据
          const orders = await this.fetchOrdersFromHospital(apiConfig, startDate, endDate);
          
          if (orders.length > 0) {
            // 保存数据到数据库
            await this.saveOrdersToDatabase(orders, apiConfig);
            
            // 更新结果
            results.totalOrders += orders.length;
            results.successHospitals++;
            results.details.push({
              hospital: apiConfig.name,
              status: 'success',
              ordersCount: orders.length
            });
          } else {
            results.details.push({
              hospital: apiConfig.name,
              status: 'no_data',
              ordersCount: 0
            });
          }
        } catch (error) {
          this.logger.error(`处理医院 ${apiConfig.name} 时出错: ${error.message}`);
          results.failedHospitals++;
          results.details.push({
            hospital: apiConfig.name,
            status: 'failed',
            error: error.message
          });
        }
      }
      
      this.logger.log(`同步完成，成功处理 ${results.successHospitals}/${results.totalHospitals} 个医院，共 ${results.totalOrders} 条订单`);
      return results;
    } catch (error) {
      this.logger.error(`同步过程中出错: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取订单的报告列表
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async fetchReportList(orderId: string, apiConfig: HospitalApiConfig): Promise<any> {
    try {
      // 构建请求URL
      const baseUrl = apiConfig.apiTenantUrl;
      if (!baseUrl) {
        this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
        return null;
      }
      
      const url = `${baseUrl}/peis/core/public/openapi/report/list?2__tenant=${apiConfig.apiTenantId}`;
      
      // 设置请求头
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (apiConfig.apiTenantId) {
        headers['Cookie'] = `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`;
      }
      
      this.logger.debug(`请求报告列表，URL: ${url}, OrderID: ${orderId}`);
      
      // 设置请求体
      const requestBody = {
        orderId: orderId
      };
      
      // 发送请求
      const response = await this.retryRequest(() => 
        firstValueFrom(
          this.httpService.post(url, requestBody, { headers })
        )
      );
      
      // 处理响应
      const reportList = response.data;
      if (!reportList || !reportList.items || reportList.items.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有报告或返回无效响应`);
        return null;
      }
      
      this.logger.debug(`成功获取订单 ${orderId} 的报告列表，共 ${reportList.items.length} 个报告`);
      return reportList;
    } catch (error) {
      this.logger.error(`获取订单 ${orderId} 的报告列表失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 构建报告下载URL
   * @param orderId 订单ID
   * @param reportName 报告名称
   * @param apiConfig 医院API配置
   */
  buildReportUrl(orderId: string, reportName: string, apiConfig: HospitalApiConfig): string {
    if (!apiConfig.apiTenantUrl || !apiConfig.apiTenantId) {
      this.logger.error(`医院API配置中缺少必要参数，无法构建报告URL`);
      return '';
    }
    
    // 构建报告URL
    const baseUrl = apiConfig.apiTenantUrl;
    const tenant = apiConfig.apiTenantId.toUpperCase(); // 确保租户ID使用大写
    const encodedName = encodeURIComponent(reportName);
    
    const reportUrl = `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
    
    this.logger.debug(`构建报告URL: ${reportUrl}`);
    return reportUrl;
  }

  /**
   * 保存报告信息并建立订单与报告之间的关联
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async saveReportInfo(orderId: string, apiConfig: HospitalApiConfig): Promise<boolean> {
    try {
      // 获取报告列表
      const reportList = await this.fetchReportList(orderId, apiConfig);
      if (!reportList || !reportList.items || reportList.items.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有可用的报告`);
        return false;
      }
      
      // 检查是否有已生成的报告
      const generatedReports = reportList.items.filter(item => item.status === '已生成');
      if (generatedReports.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有已生成的报告`);
        return false;
      }
      
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        for (const report of generatedReports) {
          // 构建报告URL
          const reportUrl = this.buildReportUrl(orderId, report.name, apiConfig);
          if (!reportUrl) {
            continue;
          }
          
          // 创建新的报告记录
          const newReview = queryRunner.manager.create(ReviewEntity, {
            reviewId: `${orderId}-${Date.now()}`, // 生成唯一的reviewId
            ReportURL: reportUrl,
            hospital_id: apiConfig.hospitalId,
            system_id: apiConfig.systemId,
            apiId: apiConfig.id
          });
          
          await queryRunner.manager.save(ReviewEntity, newReview);
          this.logger.debug(`创建新报告记录: ReportURL=${reportUrl}`);
          
          const reviewId = newReview.reviewId; // 使用reviewId而不是ID
          
          // 创建订单和报告的关联
          const orderReview = queryRunner.manager.create(OrderReviewEntity, {
            OrderID: orderId,
            ReviewID: reviewId, // 使用字符串类型的reviewId
            hospital_id: apiConfig.hospitalId,
            system_id: apiConfig.systemId,
            apiId: apiConfig.id
          });
          
          await queryRunner.manager.save(OrderReviewEntity, orderReview);
          this.logger.debug(`创建订单和报告关联: OrderID=${orderId}, ReviewID=${reviewId}`);
        }
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`保存订单 ${orderId} 的报告信息完成`);
        return true;
      } catch (error) {
        // 回滚事务
        await queryRunner.rollbackTransaction();
        this.logger.error(`保存订单 ${orderId} 的报告信息失败: ${error.message}`);
        return false;
      } finally {
        // 释放连接
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`处理订单 ${orderId} 的报告信息时出错: ${error.message}`);
      return false;
    }
  }
} 