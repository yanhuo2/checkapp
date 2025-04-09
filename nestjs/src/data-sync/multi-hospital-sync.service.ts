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
        } catch (err) {
          this.logger.error(`处理订单时出错: ${err.message}`);
          errorCount++;
        }
      }
      
      // 提交事务
      await queryRunner.commitTransaction();
      
      this.logger.log(`保存数据完成: 新增 ${savedCount} 条, 更新 ${updatedCount} 条, 错误 ${errorCount} 条`);
    } catch (error) {
      // 回滚事务
      await queryRunner.rollbackTransaction();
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
} 