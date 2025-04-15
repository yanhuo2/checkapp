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
import { PhysicalExamRecordEntity } from './entities/physical-exam-record.entity';
import { CustomerPhoneEntity } from './entities/customer-phone.entity';
import axios from 'axios';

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
    @InjectRepository(PhysicalExamRecordEntity)
    private readonly physicalExamRecordRepository: Repository<PhysicalExamRecordEntity>,
    @InjectRepository(CustomerPhoneEntity)
    private readonly customerPhoneRepository: Repository<CustomerPhoneEntity>,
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
    try {
      if (!orderDetail || !orderDetail.examSummaries || orderDetail.examSummaries.length === 0) {
        this.logger.warn(`订单 ${orderDetail.orderId} 没有小结数据`);
        return;
      }
      
      for (const summary of orderDetail.examSummaries) {
        // 查询是否已存在
        const existingSummary = await this.summaryRepository.findOne({
          where: { summaryId: summary.summaryId }
        });
        
        if (!existingSummary) {
          // 创建新的summary记录
          const newSummary = this.summaryRepository.create({
            summaryId: summary.summaryId,
            diagnosisCode: summary.diagnosisCode || '',
            diagnosisName: summary.diagnosisName || '',
            summaryAdvise: summary.summaryAdvise || '',
            consultAdvise: summary.consultAdvise || '',
            apiId: apiConfig.id,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId
          });
          
          await this.summaryRepository.save(newSummary);
          
          // 创建order-summary关联
          const orderSummary = this.orderSummaryRepository.create({
            orderId: orderDetail.orderId,
            summaryId: summary.summaryId,
            apiId: apiConfig.id,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId
          });
          
          await this.orderSummaryRepository.save(orderSummary);
          
          // 查找对应的review
          const orderReviews = await this.orderReviewRepository.find({
            where: { orderId: orderDetail.orderId }
          });
          
          // 创建review-summary关联
          for (const orderReview of orderReviews) {
            const reviewSummary = this.reviewSummaryRepository.create({
              reviewId: orderReview.reviewId,
              summaryId: summary.summaryId,
              hospitalId: apiConfig.hospitalId,
              systemId: apiConfig.systemId
            });
            
            await this.reviewSummaryRepository.save(reviewSummary);
          }
        }
      }
      
      this.logger.log(`已保存订单 ${orderDetail.orderId} 的小结信息`);
    } catch (error) {
      this.logger.error(`保存订单小结信息失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 处理体检记录中的身高体重血压数据
   * @param orderId 订单ID
   * @param orderCode 订单编码
   * @param customerId 客户ID（身份证号）
   * @param apiConfig 医院API配置
   */
  async processPhysicalExamData(orderId: string, orderCode: string, customerId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      this.logger.log(`开始处理订单 ${orderId} 的体检基础数据`);
      
      // 构建API请求URL
      const baseUrl = apiConfig.apiTenantUrl;
      if (!baseUrl) {
        this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
        return;
      }
      
      // 获取订单的检查项目列表
      const orderDetailUrl = `${baseUrl}/peis/core/public/openapi/order/get?id=${orderId}`;
      const headers = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求订单详情: ${orderDetailUrl}`);
      
      const orderDetailResponse = await axios.get(orderDetailUrl, { headers });
      const orderDetail = orderDetailResponse.data;
      
      if (!orderDetail || !orderDetail.exams || orderDetail.exams.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有找到检查项目`);
        return;
      }
      
      // 查找身高体重血压检查项，考虑多种可能的命名
      const heightWeightExam = orderDetail.exams.find(exam => 
        exam.name === '身高体重血压' || 
        exam.name === '身高体重血压腰围臀围' || 
        exam.name === '身高体重' ||
        exam.name === '身高体重血压测量'
      );
      
      if (!heightWeightExam) {
        this.logger.warn(`订单 ${orderId} 没有身高体重血压相关检查项，可用的检查项：${orderDetail.exams.map(e => e.name).join(', ')}`);
        return;
      }
      
      // 获取身高体重血压检查详情
      const examDetailUrl = `${baseUrl}/peis/core/public/openapi/exam/get?id=${heightWeightExam.id}`;
      this.logger.debug(`请求身高体重血压检查详情: ${examDetailUrl}`);
      
      const examDetailResponse = await axios.get(examDetailUrl, { headers });
      const examDetail = examDetailResponse.data;
      
      if (!examDetail || !examDetail.results || examDetail.results.length === 0) {
        this.logger.warn(`未找到身高体重血压检查结果数据`);
        return;
      }
      
      // 调试输出所有可用的检查结果项
      this.logger.debug(`可用的检查结果项: ${examDetail.results.map(r => r.itemName).join(', ')}`);
      
      // 解析身高体重血压数据，考虑不同可能的命名
      const heightItem = examDetail.results.find(item => item.itemName === '身高' || item.itemName === 'height');
      const weightItem = examDetail.results.find(item => item.itemName === '体重' || item.itemName === 'weight');
      const bmiItem = examDetail.results.find(item => item.itemName === 'BMI' || item.itemName === 'bmi' || item.itemName === '体重指数');
      const systolicItem = examDetail.results.find(item => item.itemName === '收缩压' || item.itemName === 'systolic' || item.itemName === '高压');
      const diastolicItem = examDetail.results.find(item => item.itemName === '舒张压' || item.itemName === 'diastolic' || item.itemName === '低压');
      
      this.logger.debug(`找到的检查结果项: 身高=${heightItem?.textValue || '无'}, 体重=${weightItem?.textValue || '无'}, BMI=${bmiItem?.textValue || '无'}, 收缩压=${systolicItem?.textValue || '无'}, 舒张压=${diastolicItem?.textValue || '无'}`);
      
      // 获取检查日期时间
      const examDate = examDetail.reviewDateTime ? new Date(examDetail.reviewDateTime) : null;
      
      if (!examDate) {
        this.logger.warn(`检查日期不可用，将使用当前日期`);
      }
      
      // 检查物理检查记录是否已存在
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        // 创建订单-报告的关联
        if (examDetail && examDetail.id) {
          // 检查是否已存在关联
          const existingReview = await queryRunner.manager.findOne(ReviewEntity, {
            where: {
              reviewId: examDetail.id
            }
          });
          
          if (!existingReview) {
            // 创建新的报告记录
            const newReview = queryRunner.manager.create(ReviewEntity, {
              reviewId: examDetail.id,
              ReportURL: `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${apiConfig.apiTenantId.toUpperCase()}&name=健康报告`,
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(ReviewEntity, newReview);
            this.logger.debug(`创建新的检查报告记录: ${examDetail.id}`);
            
            // 创建订单-报告关联
            const orderReview = queryRunner.manager.create(OrderReviewEntity, {
              OrderID: orderId,
              ReviewID: examDetail.id,
              hospital_id: apiConfig.hospitalId,
              system_id: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(OrderReviewEntity, orderReview);
            this.logger.debug(`创建订单-报告关联: OrderID=${orderId}, ReviewID=${examDetail.id}`);
          }
        }
        
        // 查询是否已存在记录
        const existingRecord = await queryRunner.manager.query(
          `SELECT * FROM Physical_Exam_Record WHERE User_ID = ? AND Order_ID = ?`,
          [customerId, orderCode]
        );
        
        // 安全处理可能为空的值，确保转换为数字或null
        const safeDecimalValue = (item) => {
          if (!item || item.textValue === '' || item.textValue === undefined) {
            return null;
          }
          const value = parseFloat(item.textValue);
          return isNaN(value) ? null : value;
        };
        
        const heightValue = safeDecimalValue(heightItem);
        const weightValue = safeDecimalValue(weightItem);
        const bmiValue = safeDecimalValue(bmiItem);
        const systolicValue = safeDecimalValue(systolicItem);
        const diastolicValue = safeDecimalValue(diastolicItem);
        
        if (existingRecord && existingRecord.length > 0) {
          // 更新现有记录
          this.logger.debug(`更新现有体检记录，ID: ${existingRecord[0].ID}`);
          
          await queryRunner.manager.query(
            `UPDATE Physical_Exam_Record 
             SET exam_date = ?, 
                 height = ?, 
                 weight = ?, 
                 bmi = ?, 
                 systolic_pressure = ?, 
                 diastolic_pressure = ?,
                 update_time = NOW()
             WHERE ID = ?`,
            [
              examDate,
              heightValue,
              weightValue,
              bmiValue,
              systolicValue,
              diastolicValue,
              existingRecord[0].ID
            ]
          );
        } else {
          // 创建新记录
          this.logger.debug(`创建新的体检记录`);
          
          await queryRunner.manager.query(
            `INSERT INTO Physical_Exam_Record 
             (User_ID, Order_ID, exam_date, height, weight, bmi, systolic_pressure, diastolic_pressure)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              customerId,
              orderCode,
              examDate,
              heightValue,
              weightValue,
              bmiValue,
              systolicValue,
              diastolicValue
            ]
          );
        }
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`体检基础数据处理完成`);
      } catch (error) {
        // 回滚事务
        await queryRunner.rollbackTransaction();
        this.logger.error(`处理体检基础数据时发生错误: ${error.message}`);
        throw error;
      } finally {
        // 释放连接
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`处理体检基础数据失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
    }
  }

  /**
   * 处理订单详情，包括检查和处理体检数据
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async processOrderDetail(orderId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      // 获取订单详情
      const baseUrl = apiConfig.apiTenantUrl;
      if (!baseUrl) {
        this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
        return;
      }
      
      const orderDetailUrl = `${baseUrl}/peis/core/public/openapi/order/get?id=${orderId}`;
      const headers = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求订单详情: ${orderDetailUrl}`);
      
      const orderDetailResponse = await axios.get(orderDetailUrl, { headers });
      const orderDetail = orderDetailResponse.data;
      
      if (!orderDetail) {
        this.logger.warn(`未找到订单 ${orderId} 的详情`);
        return;
      }
      
      // 保存订单摘要
      await this.saveOrderSummaries(orderDetail, apiConfig);
      
      // 获取客户身份证号
      const customerId = orderDetail.customerIdentity?.idNumber;
      const orderCode = orderDetail.code;
      
      if (!customerId) {
        this.logger.warn(`订单 ${orderId} 没有客户身份证号`);
        return;
      }
      
      // 处理体检基础数据
      await this.processPhysicalExamData(orderId, orderCode, customerId, apiConfig);
      
      // 获取并保存报告信息
      await this.saveOrderReportInfo(orderId, apiConfig);
      
    } catch (error) {
      this.logger.error(`处理订单详情失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
    }
  }

  /**
   * 将体检订单数据保存到数据库
   * @param orders 体检订单数据
   * @param apiConfig 医院API配置
   */
  async saveOrdersToDatabase(orders: any[], apiConfig: HospitalApiConfig): Promise<void> {
    try {
      for (const order of orders) {
        this.logger.log(`处理订单: ${order.orderCode}`);
        
        // 查询客户是否存在
        let customer = await this.customerRepository.findOne({
          where: { customerNumber: order.customerId }
        });
        
        // 如果客户不存在，创建新客户
        if (!customer) {
          this.logger.log(`创建新客户: ${order.customerName} (ID: ${order.customerId})`);
          customer = this.customerRepository.create({
            customerNumber: order.customerId,
            name: order.customerName,
            gender: order.gender || '男', // 默认性别为男
            birthday: order.birthday ? new Date(order.birthday) : null,
            status: 0 // 默认状态
          });
          
          await this.customerRepository.save(customer);
        }
        
        // 查询订单是否存在
        let existingOrder = await this.orderRepository.findOne({
          where: { orderId: order.orderId }
        });
        
        // 如果订单不存在，创建新订单
        if (!existingOrder) {
          this.logger.log(`创建新订单: ${order.orderCode} (ID: ${order.orderId})`);
          
          const newOrder = this.orderRepository.create({
            orderId: order.orderId,
            customerId: customer.ID,
            orderCode: order.orderCode,
            orderTime: new Date(order.orderTime),
            orderType: order.orderType,
            checkGroupId: order.checkGroupId,
            checkGroupName: order.checkGroupName,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId,
            apiId: apiConfig.id
          });
          
          await this.orderRepository.save(newOrder);
          
          // 获取并处理详细信息
          await this.processOrderDetail(order.orderId, apiConfig);
        } else {
          this.logger.log(`订单已存在: ${order.orderCode} (ID: ${order.orderId})`);
        }
      }
    } catch (error) {
      this.logger.error(`保存订单数据失败: ${error.message}`);
      throw error;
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
    
    // 按照指定格式构建URL
    const reportUrl = `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
    
    this.logger.debug(`构建报告URL: ${reportUrl}`);
    return reportUrl;
  }

  /**
   * 保存订单报告信息
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async saveOrderReportInfo(orderId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      const reportList = await this.fetchReportList(orderId, apiConfig);
      
      if (!reportList || reportList.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有报告数据`);
        return;
      }
      
      for (const report of reportList) {
        // 生成短ID
        const shortReviewId = this.generateShortReviewId(orderId);
        
        // 构建报告URL
        const reportUrl = this.buildReportUrl(orderId, report.reportName, apiConfig);
        
        // 查询是否已存在
        const existingReview = await this.reviewRepository.findOne({
          where: { reviewId: shortReviewId }
        });
        
        if (!existingReview) {
          // 创建新的review记录
          const review = this.reviewRepository.create({
            reviewId: shortReviewId,
            reportUrl: reportUrl,
            apiId: apiConfig.id,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId
          });
          
          await this.reviewRepository.save(review);
          
          // 创建order-review关联
          const orderReview = this.orderReviewRepository.create({
            orderId: orderId,
            reviewId: shortReviewId,
            apiId: apiConfig.id,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId
          });
          
          await this.orderReviewRepository.save(orderReview);
        }
      }
      
      this.logger.log(`已保存订单 ${orderId} 的报告信息`);
    } catch (error) {
      this.logger.error(`保存订单报告信息失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 生成短格式的reviewId，确保不超过数据库字段长度限制
   * @param orderId 订单ID
   * @returns 生成的reviewId，格式: xxxxxx-timestamp-random
   */
  private generateShortReviewId(orderId: string): string {
    // 使用订单ID的前8个字符
    const orderPrefix = orderId.substring(0, 8);
    
    // 使用当前时间戳的后8位数字
    const timestamp = Date.now().toString().slice(-8);
    
    // 生成4位随机数字
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    // 组合ID，总长度：8 + 1 + 8 + 1 + 4 = 22个字符
    return `${orderPrefix}-${timestamp}-${randomNum}`;
  }

  /**
   * 保存客户电话号码
   * @param customerId 客户ID
   * @param phoneNumber 电话号码
   */
  async saveCustomerPhone(customerId: number, phoneNumber: string): Promise<void> {
    try {
      if (!phoneNumber || phoneNumber.trim() === '') {
        this.logger.warn(`客户 ${customerId} 的电话号码为空，跳过保存`);
        return;
      }

      // 查询是否已存在该客户的电话号码
      const existingPhone = await this.customerPhoneRepository.findOne({
        where: { customerId: customerId, phone: phoneNumber }
      });

      if (!existingPhone) {
        this.logger.log(`为客户 ${customerId} 添加电话号码: ${phoneNumber}`);
        
        // 直接使用query执行SQL插入语句，避免实体映射问题
        await this.connection.query(
          `INSERT INTO Customer_Phone (Customer_ID, Phone) VALUES (?, ?)`,
          [customerId, phoneNumber]
        );
        
        this.logger.log(`成功添加电话号码 ${phoneNumber} 到客户 ${customerId}`);
      } else {
        this.logger.log(`客户 ${customerId} 已有相同的电话号码记录 ${phoneNumber}，跳过保存`);
      }
    } catch (error) {
      this.logger.error(`保存客户 ${customerId} 的电话号码失败: ${error.message}`);
    }
  }
}