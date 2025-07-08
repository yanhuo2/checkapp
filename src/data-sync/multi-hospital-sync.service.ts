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
import { OrderSummaryEntity } from './entities/order-summary.entity';
import { PhysicalExamRecordEntity } from './entities/physical-exam-record.entity';
import { CustomerPhoneEntity } from './entities/customer-phone.entity';
import { CacheService } from './utils/cache.service';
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
  apiReportUrl: string;
}

@Injectable()
export class MultiHospitalSyncService {
  private readonly logger = new Logger(MultiHospitalSyncService.name);
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2秒
  private examDetailRequestsInProgress: number = 0;
  private activeApiRequests: number = 0;
  // 请求队列和状态管理
  private examDetailQueue: Array<{examId: string, orderId: string, apiConfig: HospitalApiConfig}> = [];
  private isProcessingQueue = false;
  private maxConcurrentRequests = 15; // 提高最大并发请求数从5到15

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
    @InjectRepository(OrderSummaryEntity)
    private readonly orderSummaryRepository: Repository<OrderSummaryEntity>,
    @InjectRepository(PhysicalExamRecordEntity)
    private readonly physicalExamRecordRepository: Repository<PhysicalExamRecordEntity>,
    @InjectRepository(CustomerPhoneEntity)
    private readonly customerPhoneRepository: Repository<CustomerPhoneEntity>,
    private readonly connection: Connection,
    private readonly cacheService: CacheService,
  ) {}

  /**
   * 异步方法，使用指数退避策略重试特定的API请求
   */
  private async retryRequest<T>(fn: () => Promise<T>, retryCount = 0): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retryCount < this.maxRetries) {
        // 使用指数退避算法计算延迟时间，基础延迟为2秒，每次加倍
        const exponentialDelay = this.retryDelay * Math.pow(2, retryCount);
        // 添加随机抖动，避免多个请求同时重试
        const jitteredDelay = exponentialDelay * (0.5 + Math.random());
        const finalDelay = Math.min(jitteredDelay, 30000); // 最大30秒延迟

        this.logger.warn(`请求失败，${Math.round(finalDelay / 1000)}秒后重试 (${retryCount + 1}/${this.maxRetries}): ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, finalDelay));
        return this.retryRequest(fn, retryCount + 1);
      }
      throw error;
    }
  }

  /**
   * 获取所有启用的医院API配置
   */
  async getEnabledHospitalApis(): Promise<HospitalApiConfig[]> {
    return this.cacheService.getOrCompute<HospitalApiConfig[]>(
      'enabled_hospital_apis',
      async () => {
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
          api_client_secret as apiClientSecret,
          api_report_url as apiReportUrl
        FROM Hospital_System_Api
        WHERE is_enable = 1
      `);
      
      this.logger.log(`找到 ${apiConfigs.length} 个启用的医院API配置`);
      return apiConfigs;
    } catch (error) {
      this.logger.error(`获取医院API配置失败: ${error.message}`);
      throw new Error(`获取医院API配置失败: ${error.message}`);
    }
      },
      { ttl: 600000 } // 缓存10分钟
    );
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
        
        const url = `${baseUrl}/public/openapi/order/list`;
        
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
        
        // 输出样本数据以便调试
        if (totalFetched === 0) {
          const sampleItem = items[0];
          this.logger.debug(`API返回数据样本:`, {
            orderId: sampleItem.id || sampleItem.orderId,
            orderCode: sampleItem.code || sampleItem.orderCode,
            customerName: sampleItem.customerName || '未提供',
            customerId: sampleItem.customerId || sampleItem.customerIdentity?.idNumber || '未提供',
            customerInfo: {
              name: sampleItem.customerName,
              idNumber: sampleItem.customerIdentity?.idNumber,
              gender: sampleItem.customerGender || sampleItem.gender
            },
            orderTime: sampleItem.createDateTime || sampleItem.orderTime,
            orderType: sampleItem.orderType,
            fullSample: JSON.stringify(sampleItem).substring(0, 500) + '...' // 只显示前500个字符
          });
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
      
      const url = `${baseUrl}/public/openapi/order/get?id=${orderId}`;
      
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
      // 检查不同可能的摘要字段名
      const summaries = orderDetail.examSummaries || orderDetail.summaries || [];
      
      if (!orderDetail || !summaries || summaries.length === 0) {
        this.logger.warn(`订单 ${orderDetail?.orderId || orderDetail?.id || 'unknown'} 没有小结数据`);
        this.logger.debug(`订单详情: ${JSON.stringify(orderDetail).substring(0, 500)}...`);
        return;
      }
      
      // 确保有有效的订单ID
      const orderId = orderDetail.orderId || orderDetail.id;
      if (!orderId) {
        this.logger.warn(`没有有效的订单ID，跳过创建关联`);
        return;
      }
      
      // 查询Orders表中该外部OrderID对应的内部ID
      const orderIdQuery = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderIdQuery || orderIdQuery.length === 0) {
        this.logger.warn(`找不到订单的内部ID: ${orderId}`);
        return;
      }
      
      const orderInternalId = orderIdQuery[0].ID;
      this.logger.debug(`订单 ${orderId} 的内部ID为: ${orderInternalId}`);
      
      this.logger.log(`开始处理 ${summaries.length} 条小结数据`);
      
      // 输出详细的调试信息，查看第一条摘要数据的结构
      if (summaries.length > 0) {
        const sampleSummary = summaries[0];
        this.logger.debug(`摘要数据样例:`, JSON.stringify(sampleSummary, null, 2));
        this.logger.debug(`摘要字段: id=${sampleSummary.id || sampleSummary.summaryId || '无'}, diagnosisCode=${sampleSummary.diagnosisCode || '无'}, name=${sampleSummary.name || sampleSummary.diagnosisName || '无'}`);
        this.logger.debug(`摘要建议: summaryAdvise=${sampleSummary.summaryAdvise || sampleSummary.advice || '无'}, consultAdvise=${sampleSummary.consultAdvise || sampleSummary.consultation || '无'}`);
      }
      
      for (const summary of summaries) {
        // 确保有有效的摘要ID
        const summaryId = summary.summaryId || summary.id;
        if (!summaryId) {
          this.logger.warn(`跳过没有ID的摘要数据`);
          continue;
        }
        
        // 查询是否已存在
        let existingSummary = null;
        if (summaryId) {
          // 先尝试通过外部 ID 查找
          existingSummary = await this.summaryRepository.findOne({
            where: { ID: summaryId }
          });
        }
        
        if (!existingSummary) {
          this.logger.log(`创建新的摘要记录: ${summaryId}`);
          
          // 检查各字段的值，使用空字符串代替null和undefined
          const diagnosisCode = summary.diagnosisCode !== undefined && summary.diagnosisCode !== null 
            ? summary.diagnosisCode 
            : '';
            
          const diagnosisName = summary.diagnosisName || summary.name || '';
          
          const summaryAdvise = summary.summaryAdvise || summary.advice || '';
          
          const consultAdvise = summary.consultAdvise || summary.consultation || '';
          
          this.logger.debug(`准备保存的摘要数据: summaryId=${summaryId}, diagnosisCode=${diagnosisCode}, diagnosisName=${diagnosisName}`);
          this.logger.debug(`摘要建议内容: summaryAdvise=${summaryAdvise ? '有值' : '无值'}, consultAdvise=${consultAdvise ? '有值' : '无值'}`);
          
          try {
            // 创建新的summary记录
            const newSummary = this.summaryRepository.create({
              diagnosisCode: diagnosisCode,
              diagnosisName: diagnosisName,
              summaryAdvise: summaryAdvise,
              consultAdvise: consultAdvise,
              apiId: apiConfig.id,
              hospitalId: apiConfig.hospitalId,
              systemId: apiConfig.systemId
            });
            
            const savedSummary = await this.summaryRepository.save(newSummary);
            this.logger.debug(`成功保存摘要: ${summaryId}, 数据库ID=${savedSummary.ID}`);
            
            // 创建order-summary关联(使用内部ID)
            this.logger.debug(`创建订单-摘要关联: 订单内部ID=${orderInternalId} -> 摘要内部ID=${savedSummary.ID}`);
            try {
              await this.connection.query(
                `INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id) 
                 VALUES (?, ?, ?, ?, ?)`,
                [orderInternalId, savedSummary.ID, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
              );
              this.logger.debug(`成功创建订单-摘要内部ID关联`);
            } catch (relationError) {
              this.logger.error(`创建订单-摘要内部ID关联失败: ${relationError.message}`);
            }
          } catch (saveError) {
            this.logger.error(`保存摘要记录失败: ${saveError.message}`, saveError.stack);
            continue; // 继续处理下一条摘要
          }
          
          // 查找对应的review
          try {
            const orderReviews = await this.orderReviewRepository.find({
              where: { orderId: orderId }
            });
            
            this.logger.debug(`找到 ${orderReviews.length} 条关联的评价记录`);
            
            // 注释掉所有创建review-summary关联的代码，因为这张表已经被移除
            /* 旧代码: 创建review-summary关联，这张表已经被移除
            for (const orderReview of orderReviews) {
              this.logger.debug(`创建评价-摘要关联: ${orderReview.reviewId} -> ${summaryId}`);
              try {
                const reviewSummary = this.reviewSummaryRepository.create({
                  reviewId: orderReview.reviewId,
                  summaryId: summaryId,
                  hospitalId: apiConfig.hospitalId,
                  systemId: apiConfig.systemId
                });
                
                await this.reviewSummaryRepository.save(reviewSummary);
                this.logger.debug(`成功创建评价-摘要关联`);
              } catch (reviewRelationError) {
                this.logger.error(`创建评价-摘要关联失败: ${reviewRelationError.message}`);
              }
            }
            */
          } catch (reviewsError) {
            this.logger.error(`查找评价记录失败: ${reviewsError.message}`);
          }
        } else {
          this.logger.log(`摘要已存在: ${summaryId}，跳过处理`);
        }
      }
      
      this.logger.log(`已保存订单 ${orderId} 的小结信息`);
    } catch (error) {
      this.logger.error(`保存订单小结信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 专门处理身高体重血压检查项目，保存到Physical_Exam_Record表
   * @param orderId 订单ID
   * @param customerId 客户身份证号码
   * @param examId 检查项目ID
   * @param apiConfig 医院API配置
   */
  async processPhysicalExamData(orderId: string, customerId: string, examId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      if (!orderId || !customerId || !examId) {
        this.logger.error(`处理身高体重血压数据缺少必要参数，订单ID: ${orderId}, 客户ID: ${customerId}, 检查ID: ${examId}`);
        return;
      }
      
      this.logger.log(`开始处理身高体重血压数据: 订单ID=${orderId}, 客户ID=${customerId}, 检查ID=${examId}`);
      
      // 获取检查项目详情
      const baseUrl = apiConfig.apiTenantUrl;
      const examDetailUrl = `${baseUrl}/public/openapi/exam/get?id=${examId}`;
      const headers = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求检查项目详情: ${examDetailUrl}`);
      const examDetailResponse = await axios.get(examDetailUrl, { headers });
      const examDetail = examDetailResponse.data;
      
      if (!examDetail || !examDetail.results || examDetail.results.length === 0) {
        this.logger.warn(`未找到检查项目详情或结果为空: ${examId}`);
        return;
      }
      
      this.logger.log(`成功获取检查项目详情: ${examId}, 共 ${examDetail.results.length} 条结果`);
      
      // 提取身高体重血压数据
      let height = null;
      let weight = null;
      let bmi = null;
      let systolicPressure = null;
      let diastolicPressure = null;
      let waist = null;
      let hip = null;
      const examDate = examDetail.reviewDateTime ? new Date(examDetail.reviewDateTime) : new Date();
      
      // 遍历检查结果项
      for (const result of examDetail.results) {
        if (!result.itemName) continue;
        
        const itemName = result.itemName.toLowerCase();
        const value = result.textValue ? parseFloat(result.textValue) : null;
        
        if (value === null || isNaN(value)) continue;
        
        if (itemName.includes('身高')) {
          height = value;
          this.logger.debug(`提取身高: ${height} cm`);
        } else if (itemName.includes('体重')) {
          weight = value;
          this.logger.debug(`提取体重: ${weight} kg`);
        } else if (itemName.includes('bmi')) {
          bmi = value;
          this.logger.debug(`提取BMI: ${bmi}`);
        } else if (itemName.includes('收缩') || itemName.includes('高压')) {
          systolicPressure = Math.round(value);
          this.logger.debug(`提取收缩压: ${systolicPressure} mmHg`);
        } else if (itemName.includes('舒张') || itemName.includes('低压')) {
          diastolicPressure = Math.round(value);
          this.logger.debug(`提取舒张压: ${diastolicPressure} mmHg`);
        } else if (itemName.includes('腰围')) {
          waist = value;
          this.logger.debug(`提取腰围: ${waist} cm`);
        } else if (itemName.includes('臀围')) {
          hip = value;
          this.logger.debug(`提取臀围: ${hip} cm`);
        }
      }
      
      // 如果数据不完整，可以计算缺失的BMI
      if (height && weight && !bmi && height > 0) {
        const heightInMeters = height / 100;
        bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(2));
        this.logger.debug(`计算BMI: ${bmi}`);
      }
      
      // 如果没有提取到数据，不处理
      if (!height && !weight && !systolicPressure && !diastolicPressure) {
        this.logger.warn(`未能提取到有效的身高体重血压数据，检查ID: ${examId}`);
        return;
      }
      
      // 开始数据库操作
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        // 1. 查询Customer表获取客户内部ID
        const customerResult = await queryRunner.query(
          `SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1`,
          [customerId]
        );
        
        if (!customerResult || customerResult.length === 0) {
          this.logger.warn(`找不到客户记录，身份证号: ${customerId}`);
          await queryRunner.rollbackTransaction();
          return;
        }
        
        const customerInternalId = customerResult[0].ID;
        this.logger.debug(`找到客户记录，内部ID: ${customerInternalId}`);
        
        // 2. 查询Orders表获取订单内部ID
        const orderResult = await queryRunner.query(
          `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
          [orderId]
        );
        
        if (!orderResult || orderResult.length === 0) {
          this.logger.warn(`找不到订单记录，订单ID: ${orderId}`);
          await queryRunner.rollbackTransaction();
          return;
        }
        
        const orderInternalId = orderResult[0].ID;
        this.logger.debug(`找到订单记录，内部ID: ${orderInternalId}`);
        
        // 3. 检查是否已存在记录
        const existingRecord = await queryRunner.query(
          `SELECT ID FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ? LIMIT 1`,
          [customerInternalId, orderInternalId]
        );
        
        if (existingRecord && existingRecord.length > 0) {
          // 更新已存在的记录
          this.logger.log(`更新已存在的体检记录，ID: ${existingRecord[0].ID}`);
          await queryRunner.query(
            `UPDATE Physical_Exam_Record SET 
             exam_date = ?, 
             height = ?, 
             weight = ?, 
             bmi = ?, 
             waist = ?, 
             hip = ?, 
             systolic_pressure = ?, 
             diastolic_pressure = ? 
             WHERE ID = ?`,
            [
              examDate,
              height,
              weight,
              bmi,
              waist,
              hip,
              systolicPressure,
              diastolicPressure,
              existingRecord[0].ID
            ]
          );
        } else {
          // 创建新记录
          this.logger.log(`创建新的体检记录，客户ID: ${customerInternalId}, 订单ID: ${orderInternalId}`);
          await queryRunner.query(
            `INSERT INTO Physical_Exam_Record 
             (Customer_ID, Order_ID, exam_date, height, weight, bmi, waist, hip, systolic_pressure, diastolic_pressure) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              customerInternalId,
              orderInternalId,
              examDate,
              height,
              weight,
              bmi,
              waist,
              hip,
              systolicPressure,
              diastolicPressure
            ]
          );
        }
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`成功保存身高体重血压数据，客户ID: ${customerInternalId}, 订单ID: ${orderInternalId}`);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        this.logger.error(`保存身高体重血压数据失败: ${error.message}`);
        throw error;
      } finally {
        await queryRunner.release();
      }
      
    } catch (error) {
      this.logger.error(`处理身高体重血压数据时出错: ${error.message}`);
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
  async processOrderDetail(orderId: string, apiConfig: HospitalApiConfig, orderCode: string): Promise<void> {
    try {
      // 获取订单详情
      const baseUrl = apiConfig.apiTenantUrl;
      if (!baseUrl) {
        this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
        return;
      }
      const orderDetailUrl = `${baseUrl}/public/openapi/order/get?id=${orderId}`;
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
      await this.saveOrderSummaries(orderDetail, apiConfig);
      if (orderDetail.exams && orderDetail.exams.length > 0) {
        const heightWeightExam = orderDetail.exams.find(exam =>
          exam.name === '身高体重血压' ||
          exam.name === '身高体重血压腰围臀围' ||
          exam.name.includes('身高体重')
        );
        if (heightWeightExam) {
          this.logger.log(`找到身高体重血压检查项目: ${heightWeightExam.name}, ID: ${heightWeightExam.id}`);
          this.processPhysicalExamData(orderId, orderDetail.customerIdentity?.idNumber, heightWeightExam.id, apiConfig)
            .catch(error => this.logger.error(`处理身高体重血压数据出错: ${error.message}`));
        } else {
          this.logger.warn(`未找到身高体重血压检查项目，订单ID: ${orderId}`);
        }
        await this.saveExamData(orderDetail.exams, apiConfig);
      }
      // 传递 orderCode
      await this.saveOrderReportInfo(orderId, apiConfig, orderCode);
    } catch (error) {
      this.logger.error(`处理订单详情失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  /**
   * 保存检查项目数据
   * @param exams 检查项目数组
   * @param apiConfig 医院API配置
   * @param options 额外选项，可包含订单内部ID
   */
  async saveExamData(exams: any[], apiConfig: HospitalApiConfig, options?: { orderInternalId?: number }): Promise<void> {
    try {
      if (!exams || !Array.isArray(exams) || exams.length === 0) {
        this.logger.warn('没有检查项目数据需要保存');
        return;
      }
      
      this.logger.log(`开始处理 ${exams.length} 条检查项目数据`);
      
      // 创建数据库事务
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        for (const exam of exams) {
          const examId = exam.id;
          const examName = exam.name;
          const orderId = exam.orderId;
          // 提取reportDateTime和reviewDateTime，可能为null
          const reportDateTime = exam.reportDateTime ? new Date(exam.reportDateTime) : null;
          const reviewDateTime = exam.reviewDateTime ? new Date(exam.reviewDateTime) : null;
          
          if (!examId || !examName) {
            this.logger.warn(`跳过无效的检查项目数据: ${JSON.stringify(exam)}`);
            continue;
          }
          
          this.logger.debug(`处理检查项目: ID=${examId}, 名称=${examName}, 订单ID=${orderId}`);
          
          // 检查是否是身高体重血压检查项目
          const isPhysicalExamItem = 
            examName === '身高体重血压' || 
            examName === '身高体重血压腰围臀围' || 
            examName.includes('身高体重');
          
          if (isPhysicalExamItem) {
            this.logger.log(`发现身高体重血压检查项目: ${examName}, ID=${examId}`);
          }
          
          // 构建报告下载URL
          const baseUrl = apiConfig.apiTenantUrl;
          const tenant = apiConfig.apiTenantId.toUpperCase();
          const reportUrl = `${baseUrl}/public/openapi/exam/download-report?id=${examId}&__tenant=${tenant}`;
          this.logger.debug(`构建检查报告下载URL: ${reportUrl}`);
          
          // 获取新的自增ID
          const newIdResult = await queryRunner.query(
            `SELECT MAX(ID) as maxId FROM Exam`
          );
          const newId = newIdResult[0].maxId ? Number(newIdResult[0].maxId) + 1 : 1;
          
          // 检查Exam表是否已存在该记录
          const existingExam = await queryRunner.query(
            `SELECT * FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
            [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          
          if (existingExam && existingExam.length > 0) {
            // 更新已存在的记录，保留Order_ID字段，避免覆盖
            this.logger.debug(`更新已存在的检查项目: ${examId}`);
            await queryRunner.query(
              `UPDATE Exam SET 
                Exam_Name = ?, 
                Report_Datetime = ?, 
                Review_Datetime = ?,
                ReportURL = ?,
                Updated_at = NOW()
               WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
              [
                examName, 
                reportDateTime, 
                reviewDateTime,
                reportUrl,
                examId, 
                apiConfig.hospitalId, 
                apiConfig.systemId, 
                apiConfig.id
              ]
            );
          } else {
            // 插入新记录，包含Order_ID字段
            this.logger.debug(`创建新的检查项目记录: ${examId}, 订单ID: ${orderId}`);
            await queryRunner.query(
              `INSERT INTO Exam (
                ID, Order_ID, Exam_ID, Exam_Name, Report_Datetime, Review_Datetime, 
                ReportURL, hospital_id, system_id, api_id, Created_at, Updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
              [
                newId,
                orderId,       // 添加订单ID
                examId, 
                examName, 
                reportDateTime, 
                reviewDateTime,
                reportUrl,
                apiConfig.hospitalId, 
                apiConfig.systemId, 
                apiConfig.id
              ]
            );
          }
          
          // 使用传入的订单内部ID或查询获取
          let orderInternalId = options?.orderInternalId;
          
          // 如果没有提供orderInternalId，则查询
          if (!orderInternalId) {
            const orderResult = await queryRunner.query(
              `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
              [orderId]
            );
            
            if (orderResult && orderResult.length > 0) {
              orderInternalId = orderResult[0].ID;
              this.logger.debug(`查询获取到订单 ${orderId} 的内部ID: ${orderInternalId}`);
            } else {
              this.logger.warn(`找不到订单的内部ID: ${orderId}`);
              continue;
            }
          } else {
            this.logger.debug(`使用传入的订单内部ID: ${orderInternalId}`);
          }
          
          // 创建订单与检查项目的关联
          this.logger.debug(`创建订单与检查项目的关联: OrderID=${orderInternalId}, ExamID=${newId}`);
          
          try {
            await queryRunner.query(
              `INSERT INTO Order_Exam (
                OrderID, ExamID, hospital_id, system_id, api_id
              ) VALUES (?, ?, ?, ?, ?)`,
              [
                orderInternalId,
                newId,
                apiConfig.hospitalId,
                apiConfig.systemId,
                apiConfig.id
              ]
            );
            
            // 将检查项目添加到处理队列中，而不是立即处理
            // 检查是否是身高体重血压检查项目
            const isPhysicalExam = 
              examName === '身高体重血压' || 
              examName === '身高体重血压腰围臀围' || 
              examName.includes('身高体重');
              
            this.logger.log(`检查项目 ${examId} (${examName}) 将被添加到处理队列`);
            this.addToExamDetailQueue(examId, orderId, apiConfig, isPhysicalExam);
            
          } catch (insertError) {
            this.logger.error(`创建订单与检查项目的关联失败: ${insertError.message}`);
            // 继续处理其他检查项目
          }
        }
        
        await queryRunner.commitTransaction();
        this.logger.log(`成功保存所有检查项目数据，并启动了获取详细结果的异步任务`);
      } catch (innerError) {
        await queryRunner.rollbackTransaction();
        this.logger.error(`保存检查项目数据时出错，已回滚事务: ${innerError.message}`);
        throw innerError;
      } finally {
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`保存检查项目数据失败: ${error.message}`);
      throw error;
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
        this.logger.log(`处理订单: ${order.orderCode || 'unknown'}`);
        
        // 尝试从不同位置获取身份证号
        const customerIdNumber = order.customerId || 
                                order.customerIdentity?.idNumber || 
                                order.customer?.idNumber;
        
        // 检查客户身份证号是否有效
        if (!customerIdNumber) {
          this.logger.warn(`跳过处理：订单 ${order.orderCode || order.id || 'unknown'} 没有有效的客户身份证号`);
          continue;
        }

        // 检查客户名称
        const customerName = order.customerName || order.customer?.name || '未知姓名';
        
        // 获取客户电话号码
        const contactPhone = order.contactPhone || order.customerPhone || order.phone || '';
        
        this.logger.log(`处理客户: ${customerName} (ID: ${customerIdNumber}), 电话: ${contactPhone || '无'}`);
        
        // 查询客户是否存在
        let customer = await this.customerRepository.findOne({
          where: { customerNumber: customerIdNumber }
        });
        
        // 如果客户不存在，创建新客户
        if (!customer) {
          this.logger.log(`创建新客户: ${customerName} (ID: ${customerIdNumber})`);
          customer = this.customerRepository.create({
            customerNumber: customerIdNumber,
            name: customerName,
            gender: order.gender || order.customerGender || '男', // 保持原始输入
            birthday: order.birthday || order.customerDob ? new Date(order.birthday || order.customerDob) : null,
            status: 0 // 默认状态
          });
          
          await this.customerRepository.save(customer);
          
          // 保存客户电话
          if (contactPhone && contactPhone.trim() !== '' && customer.ID) {
            await this.saveCustomerPhone(customer.ID, contactPhone);
          }
        } else {
          // 客户已存在，更新电话
          if (contactPhone && contactPhone.trim() !== '') {
            await this.saveCustomerPhone(customer.ID, contactPhone);
          }
        }
        
        // 订单ID检查
        const orderId = order.orderId || order.id;
        if (!orderId) {
          this.logger.warn(`跳过处理：找不到订单ID`);
          continue;
        }
        
        // 查询订单是否存在
        let existingOrder = await this.orderRepository.findOne({
          where: { orderId: orderId }
        });
        
        // 如果订单不存在，创建新订单
        if (!existingOrder) {
          this.logger.log(`创建新订单: ${order.orderCode || 'unknown'} (ID: ${orderId})`);
          
          const newOrder = this.orderRepository.create({
            orderId: orderId,
            customerId: customer.ID,
            orderCode: order.orderCode || order.code || '',
            orderTime: order.orderTime || order.createDateTime ? new Date(order.orderTime || order.createDateTime) : new Date(),
            orderType: order.orderType || '',
            checkGroupId: order.checkGroupId || '',
            checkGroupName: order.checkGroupName || '',
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId,
            apiId: apiConfig.id
          });
          
          await this.orderRepository.save(newOrder);
          
          // 获取并处理详细信息
          await this.processOrderDetail(orderId, apiConfig, order.orderCode || order.code || '');
        } else {
          this.logger.log(`订单已存在: ${order.orderCode || 'unknown'} (ID: ${orderId})`);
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
   * @param options 同步选项，可以指定是否自动修复现有数据
   */
  async syncAllHospitalsData(startDate: string, endDate: string, options?: { autoFix?: boolean }): Promise<any> {
    const results = {
      totalHospitals: 0,
      successHospitals: 0,
      failedHospitals: 0,
      totalOrders: 0,
      repairResults: {
        checked: 0,
        fixed: 0,
        failed: 0
      },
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
      
      this.logger.log(`开始并行处理${apiConfigs.length}个医院的数据...`);
      
      // 并行处理每个医院，使用Promise.all
      const hospitalPromises = apiConfigs.map(async (apiConfig) => {
        try {
          this.logger.log(`开始处理医院: ${apiConfig.name}`);
          
          // 获取体检订单数据
          const orders = await this.fetchOrdersFromHospital(apiConfig, startDate, endDate);
          
          if (orders.length > 0) {
            // 保存数据到数据库
            await this.saveOrdersToDatabase(orders, apiConfig);
            
            // 返回处理结果
            return {
              hospital: apiConfig.name,
              status: 'success',
              ordersCount: orders.length
            };
          } else {
            return {
              hospital: apiConfig.name,
              status: 'no_data',
              ordersCount: 0
            };
          }
        } catch (error) {
          this.logger.error(`处理医院 ${apiConfig.name} 时出错: ${error.message}`);
          return {
            hospital: apiConfig.name,
            status: 'failed',
            error: error.message
          };
        }
      });
      
      // 等待所有医院处理完成
      const hospitalResults = await Promise.all(hospitalPromises);
      
      // 统计结果
      hospitalResults.forEach(result => {
        results.details.push(result);
        if (result.status === 'success') {
          results.successHospitals++;
          results.totalOrders += result.ordersCount;
        } else if (result.status === 'failed') {
          results.failedHospitals++;
        }
      });
      
      this.logger.log(`同步完成，成功处理 ${results.successHospitals}/${results.totalHospitals} 个医院，共 ${results.totalOrders} 条订单`);
      
      // 检查是否需要自动修复现有数据
      if (options?.autoFix) {
        this.logger.log(`开始检查日期范围内现有数据的完整性: ${startDate} 至 ${endDate}`);
        
        // 按顺序处理每个医院的数据修复
        for (const apiConfig of apiConfigs) {
          try {
            // 查询指定日期范围内已存在但缺少OrderID的检查记录
            const examsWithoutOrderId = await this.connection.query(`
              SELECT e.* FROM Exam e 
              WHERE e.hospital_id = ? AND e.system_id = ? AND e.api_id = ?
              AND (e.Order_ID IS NULL OR e.Order_ID = '')
              AND (e.Report_Datetime BETWEEN ? AND ? OR e.Review_Datetime BETWEEN ? AND ?)
            `, [
              apiConfig.hospitalId, 
              apiConfig.systemId, 
              apiConfig.id, 
              `${startDate} 00:00:00`, 
              `${endDate} 23:59:59`,
              `${startDate} 00:00:00`, 
              `${endDate} 23:59:59`
            ]);
            
            if (examsWithoutOrderId && examsWithoutOrderId.length > 0) {
              this.logger.log(`找到${examsWithoutOrderId.length}条缺少OrderID的检查记录，医院：${apiConfig.name}`);
              results.repairResults.checked += examsWithoutOrderId.length;
              
              // 针对每条记录尝试从API获取详情并补充OrderID
              for (const exam of examsWithoutOrderId) {
                try {
                  const examDetail = await this.fetchExamDetailFromApi(exam.Exam_ID, apiConfig);
                  if (examDetail && examDetail.orderId) {
                    // 更新Exam表中的OrderID
                    await this.connection.query(`
                      UPDATE Exam SET Order_ID = ?, Updated_at = NOW() 
                      WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?
                    `, [examDetail.orderId, exam.Exam_ID, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]);
                    
                    // 获取并保存检查详情
                    await this.fetchAndSaveExamDetails(exam.Exam_ID, examDetail.orderId, apiConfig);
                    this.logger.log(`成功修复检查记录的OrderID: ${exam.Exam_ID} -> ${examDetail.orderId}`);
                    results.repairResults.fixed++;
                  } else {
                    // 如果API返回结果中没有orderId，尝试从API返回的其他字段中获取
                    const apiExamId = examDetail?.id;
                    
                    if (apiExamId) {
                      // 查询订单表，尝试找到可能关联的订单
                      const relatedOrders = await this.connection.query(`
                        SELECT o.OrderID FROM Orders o
                        JOIN Order_Exam oe ON o.ID = oe.OrderID
                        JOIN Exam e ON oe.ExamID = e.ID
                        WHERE e.Exam_Name = ? AND o.Hospital_ID = ? 
                        AND o.created_at BETWEEN ? AND ?
                        LIMIT 1
                      `, [
                        exam.Exam_Name,
                        apiConfig.hospitalId,
                        `${startDate} 00:00:00`,
                        `${endDate} 23:59:59`
                      ]);
                      
                      if (relatedOrders && relatedOrders.length > 0) {
                        const relatedOrderId = relatedOrders[0].OrderID;
                        await this.connection.query(`
                          UPDATE Exam SET Order_ID = ?, Updated_at = NOW() 
                          WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?
                        `, [relatedOrderId, exam.Exam_ID, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]);
                        
                        await this.fetchAndSaveExamDetails(exam.Exam_ID, relatedOrderId, apiConfig);
                        this.logger.log(`通过关联信息修复检查记录的OrderID: ${exam.Exam_ID} -> ${relatedOrderId}`);
                        results.repairResults.fixed++;
                      } else {
                        this.logger.warn(`未能为检查记录找到关联的OrderID: ${exam.Exam_ID}`);
                        results.repairResults.failed++;
                      }
                    } else {
                      this.logger.warn(`API返回的检查详情中没有OrderID: ${exam.Exam_ID}`);
                      results.repairResults.failed++;
                    }
                  }
                } catch (examError) {
                  this.logger.error(`修复检查记录OrderID失败: ${exam.Exam_ID}, 错误: ${examError.message}`);
                  results.repairResults.failed++;
                }
              }
            } else {
              this.logger.log(`医院 ${apiConfig.name} 在指定日期范围内没有发现缺少OrderID的检查记录`);
            }
            
            // 查询指定日期范围内已存在但缺少详情的检查记录
            const examsWithoutDetails = await this.connection.query(`
              SELECT e.* FROM Exam e 
              WHERE e.hospital_id = ? AND e.system_id = ? AND e.api_id = ?
              AND e.Order_ID IS NOT NULL AND e.Order_ID != ''
              AND NOT EXISTS (
                SELECT 1 FROM Exam_Details ed 
                WHERE ed.Exam_Main_ID = e.ID
              )
              AND (e.Report_Datetime BETWEEN ? AND ? OR e.Review_Datetime BETWEEN ? AND ?)
            `, [
              apiConfig.hospitalId, 
              apiConfig.systemId, 
              apiConfig.id, 
              `${startDate} 00:00:00`, 
              `${endDate} 23:59:59`,
              `${startDate} 00:00:00`, 
              `${endDate} 23:59:59`
            ]);
            
            if (examsWithoutDetails && examsWithoutDetails.length > 0) {
              this.logger.log(`找到${examsWithoutDetails.length}条缺少详情的检查记录，医院：${apiConfig.name}`);
              results.repairResults.checked += examsWithoutDetails.length;
              
              // 针对每条记录获取和保存详情
              for (const exam of examsWithoutDetails) {
                try {
                  await this.fetchAndSaveExamDetails(exam.Exam_ID, exam.Order_ID, apiConfig);
                  this.logger.log(`成功补充检查详情: ${exam.Exam_ID}, OrderID: ${exam.Order_ID}`);
                  results.repairResults.fixed++;
                } catch (examError) {
                  this.logger.error(`补充检查详情失败: ${exam.Exam_ID}, 错误: ${examError.message}`);
                  results.repairResults.failed++;
                }
              }
            } else {
              this.logger.log(`医院 ${apiConfig.name} 在指定日期范围内没有发现缺少详情的检查记录`);
            }
          } catch (error) {
            this.logger.error(`检查医院${apiConfig.name}的现有数据时出错: ${error.message}`);
          }
        }
        
        this.logger.log(`数据修复完成: 检查=${results.repairResults.checked}, 修复=${results.repairResults.fixed}, 失败=${results.repairResults.failed}`);
      }
      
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
      
      const url = `${baseUrl}/public/openapi/report/list?2__tenant=${apiConfig.apiTenantId}`;
      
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
    
    // 输入参数检查
    this.logger.debug(`构建报告URL的原始reportName: ${reportName}`);
    
    // 强制检查报告名称是否为空或undefined，不仅在值上，还在类型上
    if (!reportName || reportName === 'undefined' || reportName === undefined || typeof reportName !== 'string') {
      // 使用默认名称"健康报告"
      reportName = '健康报告';
      this.logger.warn(`报告名称无效，使用默认名称: ${reportName}`);
    }
    
    // 确保一定是字符串类型
    const finalReportName = String(reportName).trim();
    
    // 最后安全检查
    if (!finalReportName || finalReportName === 'undefined') {
      this.logger.warn(`最终报告名称仍然无效，强制使用健康报告`);
      const encodedName = encodeURIComponent('健康报告');
      const reportUrl = `${baseUrl}/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
      this.logger.debug(`构建报告URL (强制使用默认名称): ${reportUrl}`);
      return reportUrl;
    }
    
    const encodedName = encodeURIComponent(finalReportName);
    
    // 按照指定格式构建URL
    const reportUrl = `${baseUrl}/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
    
    this.logger.debug(`构建报告URL (使用有效名称 ${finalReportName}): ${reportUrl}`);
    return reportUrl;
  }

  /**
   * 保存订单报告信息
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   * @param options 额外选项，可包含订单内部ID
   */
  async saveOrderReportInfo(orderId: string, apiConfig: HospitalApiConfig, orderCode: string, options?: { orderInternalId?: number }): Promise<void> {
    try {
      // 23/3/2 特殊逻辑：直接插入一条报告
      if (apiConfig.id === 23 && apiConfig.hospitalId === 3 && apiConfig.systemId === 2) {
        const queryRunner = this.connection.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
          let orderInternalId = options?.orderInternalId;
          if (!orderInternalId) {
            const orderResult = await queryRunner.query(
              `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
              [orderId]
            );
            if (!orderResult || orderResult.length === 0) {
              this.logger.error(`找不到订单记录: ${orderId}`);
              await queryRunner.rollbackTransaction();
              return;
            }
            orderInternalId = orderResult[0].ID;
          }
          const reportName = '健康体检报告';
          const status = '已完成';
          const version = '1';
          const generateDateTime = new Date();
          const reportUrl = `${apiConfig.apiReportUrl}/${orderCode}.pdf`;
          const shortOrderId = orderId.substring(0, 8);
          const timestamp = Date.now().toString().slice(-6);
          const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
          const reviewId = `${shortOrderId}-${timestamp}-${randomNum}`;
          await queryRunner.query(
            `INSERT INTO Review (
              reviewId, 
              ReportName, 
              ReportURL, 
              Status, 
              version, 
              generateDateTime, 
              hospital_id, 
              system_id, 
              api_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              reviewId,
              reportName,
              reportUrl,
              status,
              version,
              generateDateTime,
              apiConfig.hospitalId,
              apiConfig.systemId,
              apiConfig.id
            ]
          );
          const insertedReviewResult = await queryRunner.query(
            `SELECT ID FROM Review WHERE reviewId = ? ORDER BY ID DESC LIMIT 1`,
            [reviewId]
          );
          if (!insertedReviewResult || insertedReviewResult.length === 0) {
            throw new Error(`无法获取插入的Review记录ID`);
          }
          const reviewInternalId = insertedReviewResult[0].ID;
          await queryRunner.query(
            `INSERT INTO Order_Review (
              OrderID, 
              ReviewID, 
              hospital_id, 
              system_id, 
              api_id
            ) VALUES (?, ?, ?, ?, ?)`,
            [
              orderInternalId,
              reviewInternalId,
              apiConfig.hospitalId,
              apiConfig.systemId,
              apiConfig.id
            ]
          );
          await queryRunner.commitTransaction();
          this.logger.log(`23/3/2特殊医院，已直接插入一条报告: ${orderId}`);
        } catch (error) {
          this.logger.error(`23/3/2特殊医院插入报告失败: ${error.message}`);
          if (queryRunner.isTransactionActive) {
            await queryRunner.rollbackTransaction();
          }
        } finally {
          await queryRunner.release();
        }
        return;
      }
      // 非 23/3/2 逻辑
      this.logger.log(`开始获取订单报告信息: ${orderId}`);
      this.logger.log(`当前医院配置: ${apiConfig}`);
      // 用 apiReportUrl 替换 baseUrl
      const reportBaseUrl = apiConfig.apiReportUrl;
      const tenant = apiConfig.apiTenantId.toUpperCase();
      // 只保留 else 分支
      const reportListUrl = `${reportBaseUrl}/public/openapi/report/list`;
      const headers = {
        'Content-Type': 'application/json',
        '__tenant': tenant,
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId.toLowerCase()}`
      };
      this.logger.debug(`报告列表请求URL: ${reportListUrl}`);
      this.logger.debug(`请求头: ${JSON.stringify(headers)}`);
      const requestData = { orderId: orderId };
      this.logger.debug(`请求体: ${JSON.stringify(requestData)}`);
      let reportResponse;
      try {
        reportResponse = await axios.post(reportListUrl, requestData, { headers });
        this.logger.debug(`POST请求获取报告列表成功, 状态码: ${reportResponse.status}`);
      } catch (postError) {
        this.logger.error(`POST请求获取报告列表失败: ${postError.message}`);
        try {
          const getReportListUrl = `${reportBaseUrl}/public/openapi/report/list?orderId=${orderId}`;
          this.logger.debug(`尝试GET请求: ${getReportListUrl}`);
          reportResponse = await axios.get(getReportListUrl, { headers });
          this.logger.debug(`GET请求获取报告列表成功, 状态码: ${reportResponse.status}`);
        } catch (getError) {
          this.logger.error(`GET请求获取报告列表也失败: ${getError.message}`);
          this.logger.debug(`无法从API获取报告列表，创建默认健康报告记录`);
          return await this.createDefaultReportRecord(orderId, apiConfig, orderCode, options);
        }
      }
      const reportData = reportResponse.data;
      this.logger.debug(`报告列表响应数据类型: ${typeof reportData}, 是数组: ${Array.isArray(reportData)}`);
      let reports = [];
      if (reportData && reportData.items && Array.isArray(reportData.items)) {
        reports = reportData.items;
        this.logger.debug(`从响应中获取到 ${reports.length} 个报告 (items 格式)`);
      } else if (reportData && Array.isArray(reportData)) {
        reports = reportData;
        this.logger.debug(`从响应中获取到 ${reports.length} 个报告 (数组格式)`);
      } else if (reportData && reportData.data && Array.isArray(reportData.data)) {
        reports = reportData.data;
        this.logger.debug(`从响应中获取到 ${reports.length} 个报告 (data 格式)`);
      } else if (reportData && reportData.data && reportData.data.items && Array.isArray(reportData.data.items)) {
        reports = reportData.data.items;
        this.logger.debug(`从响应中获取到 ${reports.length} 个报告 (data.items 格式)`);
      } else {
        this.logger.warn(`无法解析报告列表响应: ${JSON.stringify(reportData)}`);
        return await this.createDefaultReportRecord(orderId, apiConfig, orderCode, options);
      }
      if (!reports || reports.length === 0) {
        this.logger.warn(`未找到报告数据: ${orderId}, 创建默认健康报告记录`);
        return await this.createDefaultReportRecord(orderId, apiConfig, orderCode, options);
      }
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        let orderInternalId = options?.orderInternalId;
        if (!orderInternalId) {
          const orderResult = await queryRunner.query(
            `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
            [orderId]
          );
          if (!orderResult || orderResult.length === 0) {
            this.logger.error(`找不到订单记录: ${orderId}`);
            await queryRunner.rollbackTransaction();
            return;
          }
          orderInternalId = orderResult[0].ID;
        }
        this.logger.log(`订单 ${orderId} 的内部ID: ${orderInternalId}`);
        for (const report of reports) {
          const reportName = report.name || '健康体检报告';
          const status = report.status || '';
          const version = report.version || '1';
          let generateDateTime;
          try {
            generateDateTime = report.generateDateTime ? new Date(report.generateDateTime) : new Date();
          } catch (dateError) {
            this.logger.warn(`日期格式转换错误，使用当前日期: ${dateError.message}`);
            generateDateTime = new Date();
          }
          // 只保留 else 分支的 URL 拼接
          const reportUrl = `${apiConfig.apiReportUrl}/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodeURIComponent(reportName)}`;
          const shortOrderId = orderId.substring(0, 8);
          const timestamp = Date.now().toString().slice(-6);
          const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
          const reviewId = `${shortOrderId}-${timestamp}-${randomNum}`;
          this.logger.debug(`处理报告: ${reportName}, ReviewID: ${reviewId}`);
          try {
            await queryRunner.query(
              `INSERT INTO Review (
                reviewId, 
                ReportName, 
                ReportURL, 
                Status, 
                version, 
                generateDateTime, 
                hospital_id, 
                system_id, 
                api_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                reviewId,
                reportName,
                reportUrl,
                status,
                version,
                generateDateTime,
                apiConfig.hospitalId,
                apiConfig.systemId,
                apiConfig.id
              ]
            );
            const insertedReviewResult = await queryRunner.query(
              `SELECT ID FROM Review WHERE reviewId = ? ORDER BY ID DESC LIMIT 1`,
              [reviewId]
            );
            if (!insertedReviewResult || insertedReviewResult.length === 0) {
              throw new Error(`无法获取插入的Review记录ID`);
            }
            const reviewInternalId = insertedReviewResult[0].ID;
            this.logger.debug(`报告记录创建成功: ID=${reviewInternalId}, reviewId=${reviewId}`);
            await queryRunner.query(
              `INSERT INTO Order_Review (
                OrderID, 
                ReviewID, 
                hospital_id, 
                system_id, 
                api_id
              ) VALUES (?, ?, ?, ?, ?)`,
              [
                orderInternalId,
                reviewInternalId,
                apiConfig.hospitalId,
                apiConfig.systemId,
                apiConfig.id
              ]
            );
            this.logger.debug(`订单-报告关联创建成功: OrderID=${orderInternalId}, ReviewID=${reviewInternalId}`);
          } catch (error) {
            this.logger.error(`创建报告记录失败: ${error.message}`);
          }
        }
        await queryRunner.commitTransaction();
        this.logger.log(`成功保存所有报告信息: ${orderId}`);
        try {
          const savedReviews = await this.connection.query(
            `SELECT r.* FROM Review r
             JOIN Order_Review orv ON r.ID = orv.ReviewID
             JOIN Orders o ON orv.OrderID = o.ID
             WHERE o.OrderID = ?`,
            [orderId]
          );
          if (savedReviews && savedReviews.length > 0) {
            this.logger.log(`验证成功: 找到 ${savedReviews.length} 条与订单 ${orderId} 关联的报告记录`);
          } else {
            this.logger.warn(`验证警告: 未找到与订单 ${orderId} 关联的报告记录!`);
          }
        } catch (validationError) {
          this.logger.error(`验证数据时出错: ${validationError.message}`);
        }
      } catch (error) {
        this.logger.error(`保存报告信息时出错: ${error.message}`);
        if (queryRunner.isTransactionActive) {
          await queryRunner.rollbackTransaction();
          this.logger.log(`事务已回滚`);
        }
      } finally {
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`保存订单报告信息失败: ${error.message}`);
      if (error.stack) {
        this.logger.error(`错误堆栈: ${error.stack}`);
      }
    }
  }

  /**
   * 当无法从API获取报告列表时，创建默认报告记录
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   * @param options 额外选项，可包含订单内部ID
   */
  private async createDefaultReportRecord(orderId: string, apiConfig: HospitalApiConfig, orderCode: string, options?: { orderInternalId?: number }): Promise<void> {
    this.logger.log(`为订单 ${orderId} 创建默认报告记录`);
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      let orderInternalId = options?.orderInternalId;
      if (!orderInternalId) {
        const orderResult = await queryRunner.query(
          `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
          [orderId]
        );
        if (!orderResult || orderResult.length === 0) {
          this.logger.error(`找不到订单记录: ${orderId}`);
          await queryRunner.rollbackTransaction();
          return;
        }
        orderInternalId = orderResult[0].ID;
      }
      this.logger.debug(`订单 ${orderId} 的内部ID: ${orderInternalId}`);
      const reportName = '健康体检报告';
      let reportUrl: string;
      if (apiConfig.id === 23 && apiConfig.hospitalId === 3 && apiConfig.systemId === 2) {
        reportUrl = `${apiConfig.apiReportUrl}/${orderCode}.pdf`;
      } else {
        reportUrl = `${apiConfig.apiReportUrl}/public/openapi/report/download?orderId=${orderId}&__tenant=${apiConfig.apiTenantId.toUpperCase()}&name=${encodeURIComponent(reportName)}`;
      }
      const shortOrderId = orderId.substring(0, 8);
      const timestamp = Date.now().toString().slice(-6);
      const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      const reviewId = `${shortOrderId}-${timestamp}-${randomNum}`;
      await queryRunner.query(
        `INSERT INTO Review (
          reviewId, 
          ReportName, 
          ReportURL, 
          Status, 
          version, 
          generateDateTime, 
          hospital_id, 
          system_id, 
          api_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          reviewId,
          reportName,
          reportUrl,
          '已完成',
          '1',
          new Date(),
          apiConfig.hospitalId,
          apiConfig.systemId,
          apiConfig.id
        ]
      );
      const insertedReviewResult = await queryRunner.query(
        `SELECT ID FROM Review WHERE reviewId = ? ORDER BY ID DESC LIMIT 1`,
        [reviewId]
      );
      if (!insertedReviewResult || insertedReviewResult.length === 0) {
        throw new Error(`无法获取插入的Review记录ID`);
      }
      const reviewInternalId = insertedReviewResult[0].ID;
      this.logger.debug(`默认报告记录创建成功: ID=${reviewInternalId}, reviewId=${reviewId}`);
      await queryRunner.query(
        `INSERT INTO Order_Review (
          OrderID, 
          ReviewID, 
          hospital_id, 
          system_id, 
          api_id
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          orderInternalId,
          reviewInternalId,
          apiConfig.hospitalId,
          apiConfig.systemId,
          apiConfig.id
        ]
      );
      this.logger.debug(`默认订单-报告关联创建成功: OrderID=${orderInternalId}, ReviewID=${reviewInternalId}`);
      await queryRunner.commitTransaction();
      this.logger.log(`成功保存默认报告信息: ${orderId}`);
    } catch (error) {
      this.logger.error(`保存默认报告记录时出错: ${error.message}`);
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
        this.logger.log(`事务已回滚`);
      }
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 生成短格式的reviewId，确保不超过数据库字段长度限制
   * @param orderId 订单ID
   * @returns 生成的reviewId，格式: xxxxxx-timestamp-random
   */
  private generateShortReviewId(orderId: string): string {
    // 检查源订单ID是否已经是UUID格式
    const isUuid = orderId.includes('-') && orderId.length > 30;
    
    if (isUuid) {
      // 如果是UUID格式，使用前8个字符
      this.logger.debug(`源订单ID是UUID格式: ${orderId}`);
      
      // 使用订单ID的前8个字符
      const orderPrefix = orderId.substring(0, 8);
      
      // 使用当前时间戳的后8位数字
      const timestamp = Date.now().toString().slice(-8);
      
      // 生成4位随机数字
      const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      
      // 组合ID，总长度：8 + 1 + 8 + 1 + 4 = 22个字符
      const newId = `${orderPrefix}-${timestamp}-${randomNum}`;
      this.logger.debug(`生成短ID: ${newId}`);
      return newId;
    } else {
      // 如果是简短格式，直接使用，但确保不超过50个字符
      this.logger.debug(`源订单ID是简短格式: ${orderId}`);
      
      // 如果源ID很短，补充一些随机数以增加唯一性
      if (orderId.length < 15) {
        const timestamp = Date.now().toString().slice(-5);
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const newId = `${orderId}-${timestamp}${randomNum}`;
        this.logger.debug(`生成短ID(补充随机数): ${newId}`);
        return newId;
      }
      
      // 如果源ID长度适中，直接返回
      if (orderId.length <= 50) {
        this.logger.debug(`使用原ID: ${orderId}`);
        return orderId;
      }
      
      // 如果源ID太长，截取前50个字符
      const truncatedId = orderId.substring(0, 50);
      this.logger.debug(`截断长ID: ${truncatedId}`);
      return truncatedId;
    }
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

  /**
   * 获取检查项目详细结果并保存到数据库
   * @param examId 检查项目ID
   * @param orderId 订单ID
   * @param apiConfig 医院API配置
   */
  async fetchAndSaveExamDetails(examId: string, orderId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      // 获取订单内部ID
      const orderIdQuery = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderIdQuery || orderIdQuery.length === 0) {
        this.logger.warn(`找不到订单的内部ID: ${orderId}`);
        return;
      }
      
      const orderInternalId = orderIdQuery[0].ID;
      this.logger.debug(`订单 ${orderId} 的内部ID为: ${orderInternalId}`);
      
      // 获取检查项目详情
      this.logger.log(`开始获取检查项目详情: ${examId}, 订单ID: ${orderId}, API配置ID: ${apiConfig.id}, 医院: ${apiConfig.name}`);
      const examDetail = await this.fetchExamDetailFromApi(examId, apiConfig);
      
      if (!examDetail) {
        this.logger.warn(`无法获取检查项目详情: ${examId}`);
        return;
      }
      
      if (!examDetail.results || examDetail.results.length === 0) {
        this.logger.warn(`检查项目详情中没有结果项: ${examId}`);
        return;
      }
      
      this.logger.log(`成功获取检查项目详情，包含 ${examDetail.results.length} 个结果项`);
      
      // 构建报告下载URL
      const baseUrl = apiConfig.apiTenantUrl;
      const tenant = apiConfig.apiTenantId.toUpperCase();
      const reportUrl = `${baseUrl}/public/openapi/exam/download-report?id=${examId}&__tenant=${tenant}`;
      
      // API返回的原始examId用于关联exam_details表
      const apiExamId = examDetail.id || examId;
      
      // 创建数据库事务
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        // 首先查询Exam表中该检查项目的记录，仅用于确认检查项目存在
        const examRecord = await queryRunner.query(
          `SELECT ID, Order_ID FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
          [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        if (!examRecord || examRecord.length === 0) {
          this.logger.warn(`找不到检查项目记录: ${examId}, 医院ID: ${apiConfig.hospitalId}, 系统ID: ${apiConfig.systemId}, API ID: ${apiConfig.id}`);
          
          // 检查是否能够通过API返回的ID找到匹配的记录
          if (apiExamId && apiExamId !== examId) {
            this.logger.log(`尝试使用API返回的ID查找记录: ${apiExamId}`);
            const alternativeRecord = await queryRunner.query(
              `SELECT ID, Order_ID FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
              [apiExamId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
            );
            
            if (alternativeRecord && alternativeRecord.length > 0) {
              this.logger.log(`找到匹配的检查项目记录: API返回ID=${apiExamId}, 数据库ID=${alternativeRecord[0].ID}`);
              
              // 如果找到记录且Order_ID为空，则更新Order_ID
              if (!alternativeRecord[0].Order_ID) {
                await queryRunner.query(
                  `UPDATE Exam SET Order_ID = ?, Updated_at = NOW() WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
                  [orderId, apiExamId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
                );
                this.logger.log(`已更新检查项目记录的Order_ID: ${apiExamId} -> ${orderId}`);
              }
              
              // 使用找到的记录继续处理
              examRecord[0] = alternativeRecord[0];
            }
          }
          
          // 如果仍然找不到记录，则回滚事务并退出
          if (!examRecord || examRecord.length === 0) {
            await queryRunner.rollbackTransaction();
            await queryRunner.release();
            return;
          }
        }
        
        const examMainId = examRecord[0].ID;
        this.logger.log(`检查项目数据库记录ID: ${examMainId}`);
        
        // 更新Exam表中的ReportURL字段和Order_ID字段（如果为空）
        if (!examRecord[0].Order_ID) {
          await queryRunner.query(
            `UPDATE Exam SET Order_ID = ?, ReportURL = ?, Updated_at = NOW() WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
            [orderId, reportUrl, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          this.logger.log(`已更新检查项目记录的Order_ID和ReportURL: ${examId}`);
        } else {
          await queryRunner.query(
            `UPDATE Exam SET ReportURL = ?, Updated_at = NOW() WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
            [reportUrl, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          this.logger.log(`已更新检查项目记录的ReportURL: ${examId}`);
        }
        
        let insertCount = 0;
        let updateCount = 0;
        
        // 处理每个结果项
        for (let i = 0; i < examDetail.results.length; i++) {
          const result = examDetail.results[i];
          
          if (!result.itemName) {
            this.logger.warn(`跳过无效的检查结果项: ${JSON.stringify(result)}`);
            continue;
          }
          
          // 先检查是否存在正确的Order_ID匹配的记录
          const existingDetailWithOrderId = await queryRunner.query(
            `SELECT * FROM Exam_Details 
             WHERE Exam_Main_ID = ? AND Order_ID = ? AND Item_Name = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
            [examMainId, orderInternalId, result.itemName, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          
          // 如果找到带有正确Order_ID的记录，则更新它
          if (existingDetailWithOrderId && existingDetailWithOrderId.length > 0) {
            this.logger.debug(`更新检查项目结果(正确的Order_ID): ${result.itemName}`);
            await queryRunner.query(
              `UPDATE Exam_Details SET 
                Text_Value = ?, 
                Diagnosis = ?, 
                Unit = ?, 
                Ref_Range = ?, 
                Hint = ?, 
                Result_Flag = ?, 
                Is_Risk = ?, 
                Sort = ? 
               WHERE ID = ?`,
              [
                result.textValue,
                result.diagnosis,
                result.unit,
                result.refRange,
                result.hint,
                result.resultFlag,
                result.isRisk ? 1 : 0,
                result.sort !== undefined ? result.sort : i,
                existingDetailWithOrderId[0].ID
              ]
            );
            updateCount++;
            continue;
          }
          
          // 检查是否存在没有Order_ID或Order_ID不匹配的记录
          const existingDetailWithoutOrderId = await queryRunner.query(
            `SELECT * FROM Exam_Details 
             WHERE Exam_Main_ID = ? AND Item_Name = ? AND hospital_id = ? AND system_id = ? AND api_id = ? 
             AND (Order_ID IS NULL OR Order_ID = '' OR Order_ID != ?) LIMIT 1`,
            [examMainId, result.itemName, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id, orderInternalId]
          );
          
          if (existingDetailWithoutOrderId && existingDetailWithoutOrderId.length > 0) {
            // 更新已存在的记录，包括Order_ID
            this.logger.debug(`更新检查项目结果并补充Order_ID: ${result.itemName}`);
            await queryRunner.query(
              `UPDATE Exam_Details SET 
                Order_ID = ?,
                Text_Value = ?, 
                Diagnosis = ?, 
                Unit = ?, 
                Ref_Range = ?, 
                Hint = ?, 
                Result_Flag = ?, 
                Is_Risk = ?, 
                Sort = ? 
               WHERE ID = ?`,
              [
                orderInternalId,  // 更新Order_ID
                result.textValue,
                result.diagnosis,
                result.unit,
                result.refRange,
                result.hint,
                result.resultFlag,
                result.isRisk ? 1 : 0,
                result.sort !== undefined ? result.sort : i,
                existingDetailWithoutOrderId[0].ID
              ]
            );
            updateCount++;
          } else {
            // 插入新记录
            this.logger.debug(`创建检查项目结果: ${result.itemName}, 检查项目ID: ${examMainId}, 订单内部ID: ${orderInternalId}`);
            try {
              await queryRunner.query(
                `INSERT INTO Exam_Details (
                 Order_ID, Exam_Main_ID, Item_Name, Text_Value, Diagnosis, Unit, Ref_Range, 
                 Hint, Result_Flag, Is_Risk, Sort, hospital_id, system_id, api_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  orderInternalId,  // 使用订单内部ID
                  examMainId,       // 使用Exam表的ID字段作为关联
                  result.itemName,
                  result.textValue,
                  result.diagnosis,
                  result.unit,
                  result.refRange,
                  result.hint,
                  result.resultFlag,
                  result.isRisk ? 1 : 0,
                  result.sort !== undefined ? result.sort : i,
                  apiConfig.hospitalId,
                  apiConfig.systemId,
                  apiConfig.id
                ]
              );
              
              // 验证插入是否成功
              const insertedItem = await queryRunner.query(
                `SELECT * FROM Exam_Details 
                 WHERE Exam_Main_ID = ? AND Order_ID = ? AND Item_Name = ? 
                 ORDER BY ID DESC LIMIT 1`,
                [examMainId, orderInternalId, result.itemName]
              );
              
              if (insertedItem && insertedItem.length > 0) {
                this.logger.debug(`成功插入检查结果项: ${result.itemName}, 生成的ID: ${insertedItem[0].ID}`);
                insertCount++;
              } else {
                this.logger.warn(`插入检查结果项后未能验证结果: ${result.itemName}`);
              }
            } catch (insertError) {
              this.logger.error(`插入检查结果项失败: ${result.itemName}, 错误: ${insertError.message}`);
              // 不抛出异常，继续处理其他结果项
              continue;
            }
          }
        }
        
        // 检查并创建Order_Exam关联（如果不存在）
        const existingOrderExam = await queryRunner.query(
          `SELECT * FROM Order_Exam 
           WHERE OrderID = ? AND ExamID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
          [orderInternalId, examMainId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        if (!existingOrderExam || existingOrderExam.length === 0) {
          this.logger.log(`创建订单与检查项目的关联: OrderID=${orderInternalId}, ExamID=${examMainId}`);
          try {
            await queryRunner.query(
              `INSERT INTO Order_Exam (
                OrderID, ExamID, hospital_id, system_id, api_id
              ) VALUES (?, ?, ?, ?, ?)`,
              [
                orderInternalId,
                examMainId,
                apiConfig.hospitalId,
                apiConfig.systemId,
                apiConfig.id
              ]
            );
            this.logger.log(`成功创建订单与检查项目的关联`);
          } catch (insertError) {
            this.logger.error(`创建订单与检查项目的关联失败: ${insertError.message}`);
          }
        }
        
        // 更新Exam表，标记已经处理完成
        await queryRunner.query(
          `UPDATE Exam SET Updated_at = NOW() WHERE ID = ?`,
          [examMainId]
        );
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`检查项目 ${examId} 的详细结果保存成功，订单ID: ${orderId}，共插入 ${insertCount} 条，更新 ${updateCount} 条`);
      } catch (error) {
        // 回滚事务
        if (queryRunner.isTransactionActive) {
          await queryRunner.rollbackTransaction();
        }
        this.logger.error(`保存检查项目详细结果时发生错误: ${error.message}`);
        throw error;
      } finally {
        // 释放查询运行器
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`获取并保存检查项目详细结果失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 从API获取检查详情
   * @param examId 检查ID
   * @param apiConfig 医院API配置
   */
  async fetchExamDetailFromApi(examId: string, apiConfig: HospitalApiConfig): Promise<any> {
    // 限制并发请求数，当前处理的请求计数器
    if (!this.activeApiRequests) {
      this.activeApiRequests = 0;
    }
    
    // 检查当前活跃请求数，如果过多则延迟执行
    if (this.activeApiRequests > 5) {
      this.logger.warn(`当前活跃API请求数过多: ${this.activeApiRequests}，延迟请求`);
      const waitTime = this.activeApiRequests * 500; // 根据活跃请求数自适应等待时间
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    // 增加请求计数
    this.activeApiRequests++;
    
    let retryCount = 0;
    const maxRetries = 3;
    let retryDelay = 1000; // 基础重试延迟，会逐次增加
    
    try {
      while (retryCount <= maxRetries) {
        try {
          // 自适应超时设置，根据重试次数逐步增加
          const timeout = 10000 + (retryCount * 5000); // 从10秒开始，每次重试增加5秒
          
          const detailUrl = `${apiConfig.apiTenantUrl}/public/openapi/exam/get?id=${examId}`;
          const headers = {
            'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
          };
          
          this.logger.debug(`[尝试 ${retryCount + 1}/${maxRetries + 1}] 请求检查详情: ${detailUrl} (超时: ${timeout}ms)`);
          
          const detailResponse = await axios.get(detailUrl, { 
            headers,
            timeout: timeout
          });
          
          if (!detailResponse.data) {
            this.logger.warn(`API返回空数据: ${examId}`);
            this.activeApiRequests--; // 减少请求计数
            return null;
          }
          
          this.logger.debug(`成功获取检查详情: ${examId}, 状态码: ${detailResponse.status}`);
          this.activeApiRequests--; // 减少请求计数
          return detailResponse.data;
        } catch (error) {
          retryCount++;
          
          // 如果API请求已无希望成功，则中断重试
          const abortRequest = 
            (error.code === 'ECONNREFUSED') || 
            (error.response && error.response.status >= 400 && error.response.status < 500);
          
          if (error.response) {
            // 服务器响应了错误状态码
            this.logger.error(`API请求失败(${retryCount}/${maxRetries + 1}): 状态码 ${error.response.status}: ${error.message}`);
            
            if (abortRequest) {
              this.logger.error(`服务器拒绝请求，中断重试`);
              break;
            }
          } else if (error.request) {
            // 请求发出，但没有收到响应
            this.logger.error(`API请求无响应(${retryCount}/${maxRetries + 1}): ${error.message}`);
          } else {
            // 设置请求时出错
            this.logger.error(`API请求配置错误(${retryCount}/${maxRetries + 1}): ${error.message}`);
            if (abortRequest) break;
          }
          
          if (retryCount <= maxRetries) {
            // 指数退避策略，每次重试延迟时间增加
            retryDelay = retryDelay * (1 + Math.random());
            this.logger.log(`等待 ${Math.round(retryDelay)}ms 后重试...`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
          } else {
            this.logger.error(`达到最大重试次数 ${maxRetries + 1}，放弃获取检查详情: ${examId}`);
            break;
          }
        }
      }
    } finally {
      // 确保在所有情况下都减少请求计数
      this.activeApiRequests--;
    }
    
    return null;
  }

  /**
   * 将检查项目详情请求添加到队列
   */
  private addToExamDetailQueue(examId: string, orderId: string, apiConfig: HospitalApiConfig, isPhysicalExam = false): void {
    this.examDetailQueue.push({examId, orderId, apiConfig});
    this.logger.debug(`检查项目 ${examId} 已添加到处理队列，当前队列长度: ${this.examDetailQueue.length}`);
    
    // 如果队列未在处理中，启动处理
    if (!this.isProcessingQueue) {
      this.processExamDetailQueue();
    }
  }

  /**
   * 处理检查项目详情请求队列
   */
  private async processExamDetailQueue(): Promise<void> {
    // 设置队列正在处理中
    this.isProcessingQueue = true;
    
    try {
      // 批量处理整个队列
      while (this.examDetailQueue.length > 0) {
        // 每批次处理更多的请求
        const batchSize = Math.min(this.maxConcurrentRequests, this.examDetailQueue.length);
        const batch = this.examDetailQueue.splice(0, batchSize);
        
        this.logger.log(`开始处理一批 ${batch.length} 个检查项目详情请求，剩余队列: ${this.examDetailQueue.length}`);
        
        // 使用更高效的Promise.allSettled替代Promise.all
        // Promise.allSettled会等待所有promise完成，无论是否成功
        const results = await Promise.allSettled(
          batch.map(async ({examId, orderId, apiConfig}) => {
          try {
            await this.fetchAndSaveExamDetails(examId, orderId, apiConfig);
              this.logger.debug(`成功处理检查项目详情: ${examId}`);
            
              // 异步处理体检检查项目，不等待它完成
              this.processPhysicalExamIfNeeded(examId, orderId, apiConfig).catch(error => 
                this.logger.error(`处理身高体重血压数据出错: ${error.message}`)
              );
              
              return { success: true, examId };
          } catch (error) {
            this.logger.error(`处理检查项目详情失败 (${examId}): ${error.message}`);
              return { success: false, examId, error: error.message };
          }
          })
        );
        
        // 统计本批次处理结果
        const succeeded = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
        const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success)).length;
        
        this.logger.log(`批次处理完成: 成功=${succeeded}, 失败=${failed}`);
        
        // 考虑剩余队列的长度调整延迟时间
        const queueLength = this.examDetailQueue.length;
        let delayTime = 0;
        
        if (queueLength > 500) {
          delayTime = 100; // 队列很长，快速处理
        } else if (queueLength > 100) {
          delayTime = 200; // 队列长度适中
        } else if (queueLength > 0) {
          delayTime = 500; // 队列较短，可以稍微减轻API压力
        }
        
        if (delayTime > 0 && this.examDetailQueue.length > 0) {
          await new Promise(resolve => setTimeout(resolve, delayTime));
        }
      }
    } catch (error) {
      this.logger.error(`处理检查项目详情队列时出错: ${error.message}`);
    } finally {
      // 处理完所有请求后，重置处理状态
      this.isProcessingQueue = false;
      this.logger.log(`检查项目详情队列处理完毕`);
    }
  }
  
  /**
   * 异步处理体检检查项目
   */
  private async processPhysicalExamIfNeeded(examId: string, orderId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      // 检查是否是身高体重血压检查
      const isPhysicalExam = await this.isPhysicalExamType(examId, orderId, apiConfig);
      if (isPhysicalExam) {
        // 获取客户身份证号
        const customerIdNumber = await this.getCustomerIdByOrderId(orderId, apiConfig);
        if (customerIdNumber) {
          await this.processPhysicalExamData(orderId, customerIdNumber, examId, apiConfig);
        }
      }
    } catch (error) {
      this.logger.error(`处理体检检查项目失败 (${examId}): ${error.message}`);
      throw error;
    }
  }

  /**
   * 检查项目是否为身高体重血压类型
   */
  private async isPhysicalExamType(examId: string, orderId: string, apiConfig: HospitalApiConfig): Promise<boolean> {
    const cacheKey = `physical_exam_type:${examId}:${apiConfig.hospitalId}:${apiConfig.systemId}:${apiConfig.id}`;
    
    // 使用缓存服务获取或计算值
    return this.cacheService.getOrCompute<boolean>(
      cacheKey,
      async () => {
    try {
      // 首先查询Exam表中已存储的检查项目
      const examRecord = await this.connection.query(
        `SELECT Exam_Name FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
        [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
      );
      
      if (examRecord && examRecord.length > 0) {
        const examName = examRecord[0].Exam_Name || '';
        return (
          examName === '身高体重血压' || 
          examName === '身高体重血压腰围臀围' || 
          examName.includes('身高体重')
        );
      }
      
      return false;
    } catch (error) {
      this.logger.error(`检查项目类型判断失败: ${error.message}`);
      return false;
    }
      },
      { ttl: 3600000 } // 缓存1小时
    );
  }

  /**
   * 根据订单ID获取客户身份证号
   */
  private async getCustomerIdByOrderId(orderId: string, apiConfig: HospitalApiConfig): Promise<string | null> {
    const cacheKey = `customer_id:${orderId}:${apiConfig.hospitalId}:${apiConfig.systemId}:${apiConfig.id}`;
    
    return this.cacheService.getOrCompute<string | null>(
      cacheKey,
      async () => {
    try {
      // 尝试从数据库中获取客户信息
      const customerQuery = await this.connection.query(
        `SELECT c.Customer_Number 
         FROM Orders o 
         JOIN Customer c ON o.Customer_ID = c.ID 
         WHERE o.OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (customerQuery && customerQuery.length > 0 && customerQuery[0].Customer_Number) {
        return customerQuery[0].Customer_Number;
      }
      
      // 如果数据库中没有，尝试从API获取
      const orderDetailUrl = `${apiConfig.apiTenantUrl}/public/openapi/order/get?id=${orderId}`;
      const headers = { 'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}` };
      
      const orderDetail = await axios.get(orderDetailUrl, { headers, timeout: 15000 });
      const customerIdNumber = orderDetail.data?.customerIdentity?.idNumber;
      
      if (customerIdNumber) {
        this.logger.debug(`从API获取到客户身份证号: ${customerIdNumber}`);
        return customerIdNumber;
      }
      
      return null;
    } catch (error) {
      this.logger.error(`获取客户身份证号失败: ${error.message}`);
      return null;
    }
      },
      { ttl: 3600000 } // 缓存1小时
    );
  }
}