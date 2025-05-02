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
        const existingSummary = await this.summaryRepository.findOne({
          where: { summaryId: summaryId }
        });
        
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
              summaryId: summaryId,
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
            
            // 创建review-summary关联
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
   * 处理体检记录中的身高体重血压数据
   * @param orderId 订单ID
   * @param orderCode 订单编码
   * @param customerId 客户ID（身份证号）
   * @param apiConfig 医院API配置
   */
  async processPhysicalExamData(orderId: string, orderCode: string, customerId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      // 获取订单内部ID
      const orderQuery = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderQuery || orderQuery.length === 0) {
        this.logger.warn(`找不到订单的内部ID: ${orderId}`);
        return;
      }
      
      const orderInternalId = orderQuery[0].ID;
      
      // 获取客户内部ID
      const customerQuery = await this.connection.query(
        `SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1`,
        [customerId]
      );
      
      if (!customerQuery || customerQuery.length === 0) {
        this.logger.warn(`找不到客户的内部ID: ${customerId}`);
        return;
      }
      
      const customerInternalId = customerQuery[0].ID;
      
      // 获取体检数据
      const baseUrl = apiConfig.apiTenantUrl;
      const examDetailUrl = `${baseUrl}/public/openapi/exam/list?orderId=${orderId}`;
      const headers = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求体检数据: ${examDetailUrl}`);
      const examResponse = await axios.get(examDetailUrl, { headers });
      const examData = examResponse.data;
      
      if (!examData || !Array.isArray(examData)) {
        this.logger.warn(`未找到体检数据`);
        return;
      }
      
      // 查找身高体重血压检查项
      const heightWeightExam = examData.find(exam => 
        exam.name === '身高体重血压' || 
        exam.name === '身高体重血压腰围臀围' || 
        exam.name === '身高体重' ||
        exam.name === '身高体重血压测量'
      );
      
      if (!heightWeightExam) {
        this.logger.warn(`订单 ${orderId} 没有身高体重血压相关检查项`);
        return;
      }
      
      // 获取检查详情
      const detailUrl = `${baseUrl}/public/openapi/exam/get?id=${heightWeightExam.id}`;
      this.logger.debug(`请求检查详情: ${detailUrl}`);
      
      const detailResponse = await axios.get(detailUrl, { headers });
      const examDetail = detailResponse.data;
      
      if (!examDetail || !examDetail.results || examDetail.results.length === 0) {
        this.logger.warn(`未找到身高体重血压检查结果数据`);
        return;
      }
      
      // 使用事务处理体检记录保存
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        // 解析检查结果
        const heightItem = examDetail.results.find(item => item.itemName === '身高' || item.itemName === 'height');
        const weightItem = examDetail.results.find(item => item.itemName === '体重' || item.itemName === 'weight');
        const bmiItem = examDetail.results.find(item => item.itemName === 'BMI' || item.itemName === 'bmi' || item.itemName === '体重指数');
        const systolicItem = examDetail.results.find(item => item.itemName === '收缩压' || item.itemName === 'systolic' || item.itemName === '高压');
        const diastolicItem = examDetail.results.find(item => item.itemName === '舒张压' || item.itemName === 'diastolic' || item.itemName === '低压');
        const waistItem = examDetail.results.find(item => item.itemName === '腰围' || item.itemName === 'waist');
        const hipItem = examDetail.results.find(item => item.itemName === '臀围' || item.itemName === 'hip');
        
        // 创建体检记录
        const physicalExam = new PhysicalExamRecordEntity();
        physicalExam.userId = customerInternalId;
        physicalExam.orderId = orderInternalId;
        physicalExam.exam_date = examDetail.reviewDateTime ? new Date(examDetail.reviewDateTime) : new Date();
        physicalExam.height = heightItem ? parseFloat(heightItem.textValue) : null;
        physicalExam.weight = weightItem ? parseFloat(weightItem.textValue) : null;
        physicalExam.bmi = bmiItem ? parseFloat(bmiItem.textValue) : null;
        physicalExam.waist = waistItem ? parseFloat(waistItem.textValue) : null;
        physicalExam.hip = hipItem ? parseFloat(hipItem.textValue) : null;
        physicalExam.systolic_pressure = systolicItem ? parseInt(systolicItem.textValue) : null;
        physicalExam.diastolic_pressure = diastolicItem ? parseInt(diastolicItem.textValue) : null;
        
        // 保存体检记录
        await queryRunner.manager.save(PhysicalExamRecordEntity, physicalExam);
        
        await queryRunner.commitTransaction();
        this.logger.log(`成功保存体检记录: 客户ID=${customerInternalId}, 订单ID=${orderInternalId}`);
        
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
      
    } catch (error) {
      this.logger.error(`处理体检数据失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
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
      
      // 检查摘要数据是否存在
      const hasSummaries = !!(orderDetail.summaries && orderDetail.summaries.length > 0);
      const hasExamSummaries = !!(orderDetail.examSummaries && orderDetail.examSummaries.length > 0);
      
      this.logger.log(`订单详情：ID=${orderId}, 摘要数据: summaries=${hasSummaries ? orderDetail.summaries.length : 0}, examSummaries=${hasExamSummaries ? orderDetail.examSummaries.length : 0}`);
      
      // 输出摘要数据详情
      if (hasSummaries && orderDetail.summaries.length > 0) {
        const firstSummary = orderDetail.summaries[0];
        this.logger.debug(`摘要数据示例(summaries): ${JSON.stringify(firstSummary).substring(0, 500)}...`);
      }
      
      if (hasExamSummaries && orderDetail.examSummaries.length > 0) {
        const firstExamSummary = orderDetail.examSummaries[0];
        this.logger.debug(`摘要数据示例(examSummaries): ${JSON.stringify(firstExamSummary).substring(0, 500)}...`);
      }
      
      // 处理检查项目数据
      if (orderDetail.exams && Array.isArray(orderDetail.exams) && orderDetail.exams.length > 0) {
        this.logger.log(`开始处理订单 ${orderId} 的检查项目信息，共 ${orderDetail.exams.length} 项`);
        
        // 确保每个检查项目都有正确的订单ID
        orderDetail.exams.forEach(exam => {
          if (!exam.orderId) {
            exam.orderId = orderId;
            this.logger.debug(`为检查项目 ${exam.id} 设置订单ID: ${orderId}`);
          }
        });
        
        await this.saveExamData(orderDetail.exams, apiConfig);
        
        // 为每个检查项目获取详细结果
        for (const exam of orderDetail.exams) {
          // 只获取已有报告日期的检查项目的详细结果
          if (exam.id && exam.reportDateTime) {
            this.logger.log(`获取已完成的检查项目 ${exam.id} - ${exam.name} 的详细结果`);
            try {
              await this.fetchAndSaveExamDetails(exam.id, orderId, apiConfig);
            } catch (detailError) {
              this.logger.error(`获取检查项目 ${exam.id} 详细结果失败: ${detailError.message}`);
              // 继续处理下一个检查项目，不影响主流程
            }
          } else {
            this.logger.debug(`检查项目 ${exam.id} - ${exam.name} 未完成，跳过获取详细结果`);
          }
        }
      } else {
        this.logger.debug(`订单 ${orderId} 没有检查项目数据`);
      }
      
      // 保存订单摘要
      this.logger.log(`开始保存订单摘要信息: ${orderId}`);
      try {
        await this.saveOrderSummaries(orderDetail, apiConfig);
        this.logger.log(`订单摘要信息保存成功: ${orderId}`);
      } catch (summaryError) {
        this.logger.error(`保存订单摘要信息失败: ${summaryError.message}`, summaryError.stack);
      }
      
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
   * 保存检查项目数据
   * @param exams 检查项目数组
   * @param apiConfig 医院API配置
   */
  async saveExamData(exams: any[], apiConfig: HospitalApiConfig): Promise<void> {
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
          
          // 检查Order_Exam表中是否已存在关联
          if (orderId) {
            // 首先查询Orders表中该外部OrderID对应的内部ID
            const orderIdQuery = await queryRunner.query(
              `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
              [orderId]
            );
            
            if (!orderIdQuery || orderIdQuery.length === 0) {
              this.logger.warn(`找不到订单的内部ID: ${orderId}`);
              continue;
            }
            
            const orderInternalId = orderIdQuery[0].ID;
            
            // 查询Exam表中该外部ExamID对应的内部ID
            const examIdQuery = await queryRunner.query(
              `SELECT ID FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
              [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
            );
            
            if (!examIdQuery || examIdQuery.length === 0) {
              this.logger.warn(`找不到检查项目的内部ID: ${examId}`);
              continue;
            }
            
            const examInternalId = examIdQuery[0].ID;
            
            const existingOrderExam = await queryRunner.query(
              `SELECT * FROM Order_Exam WHERE OrderID = ? AND ExamID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
              [orderInternalId, examInternalId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
            );
            
            if (!existingOrderExam || existingOrderExam.length === 0) {
              // 创建订单与检查项目的关联
              this.logger.debug(`创建订单与检查项目的关联: OrderID=${orderInternalId}, ExamID=${examInternalId}`);
              await queryRunner.query(
                `INSERT INTO Order_Exam (OrderID, ExamID, hospital_id, system_id, api_id) 
                 VALUES (?, ?, ?, ?, ?)`,
                [orderInternalId, examInternalId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
              );
            }
          }
          
          // 获取并保存检查项目的详细结果
          if (orderId) {
            try {
              await this.fetchAndSaveExamDetails(examId, orderId, apiConfig);
            } catch (error) {
              this.logger.error(`获取检查项目 ${examId} 的详细结果失败: ${error.message}`);
              // 继续处理其他检查项目，不中断整个流程
            }
          }
        }
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`检查项目数据保存成功，共处理 ${exams.length} 项`);
      } catch (error) {
        // 回滚事务
        if (queryRunner.isTransactionActive) {
          await queryRunner.rollbackTransaction();
        }
        this.logger.error(`保存检查项目数据时发生错误: ${error.message}`);
        throw error;
      } finally {
        // 释放连接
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
            gender: order.gender || order.customerGender || '男', // 默认性别为男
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
          await this.processOrderDetail(orderId, apiConfig);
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
   */
  async saveOrderReportInfo(orderId: string, apiConfig: HospitalApiConfig): Promise<void> {
    try {
      // 获取订单内部ID
      const orderQuery = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderQuery || orderQuery.length === 0) {
        this.logger.warn(`找不到订单的内部ID: ${orderId}`);
        return;
      }
      
      const orderInternalId = orderQuery[0].ID;
      
      // 获取报告列表
      const baseUrl = apiConfig.apiTenantUrl;
      const reportListUrl = `${baseUrl}/public/openapi/report/list?orderId=${orderId}`;
      const headers = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求报告列表: ${reportListUrl}`);
      const reportListResponse = await axios.get(reportListUrl, { headers });
      const reports = reportListResponse.data;
      
      if (!reports || !Array.isArray(reports)) {
        this.logger.warn(`未找到报告数据: ${orderId}`);
        return;
      }
      
      // 使用事务处理所有报告
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        for (const report of reports) {
          const {
            name: reportName,
            status,
            version,
            generateDateTime,
            url: reportUrl
          } = report;
          
          // 使用订单ID和报告名称生成唯一的reviewId
          const reviewId = `${orderId}_${reportName}_${version}`;
          
          // 检查Review是否已存在
          const existingReview = await queryRunner.manager.findOne(ReviewEntity, {
            where: { reviewId }
          });
          
          if (existingReview) {
            // 更新现有记录
            existingReview.reportName = reportName;
            existingReview.status = status;
            existingReview.version = version;
            existingReview.generateDateTime = generateDateTime;
            existingReview.reportUrl = reportUrl;
            existingReview.hospitalId = apiConfig.hospitalId;
            existingReview.systemId = apiConfig.systemId;
            existingReview.apiId = apiConfig.id;
            
            await queryRunner.manager.save(ReviewEntity, existingReview);
            
            // 检查Order_Review关联是否存在
            const existingOrderReview = await queryRunner.manager.findOne(OrderReviewEntity, {
              where: {
                orderId,
                reviewId,
                hospitalId: apiConfig.hospitalId,
                systemId: apiConfig.systemId,
                apiId: apiConfig.id
              }
            });
            
            if (!existingOrderReview) {
              // 创建新的关联
              const orderReview = new OrderReviewEntity();
              orderReview.orderId = orderId;
              orderReview.reviewId = reviewId;
              orderReview.hospitalId = apiConfig.hospitalId;
              orderReview.systemId = apiConfig.systemId;
              orderReview.apiId = apiConfig.id;
              
              await queryRunner.manager.save(OrderReviewEntity, orderReview);
            }
          } else {
            // 创建新的Review记录
            const newReview = new ReviewEntity();
            newReview.reviewId = reviewId;
            newReview.reportName = reportName;
            newReview.status = status;
            newReview.version = version;
            newReview.generateDateTime = generateDateTime;
            newReview.reportUrl = reportUrl;
            newReview.hospitalId = apiConfig.hospitalId;
            newReview.systemId = apiConfig.systemId;
            newReview.apiId = apiConfig.id;
            
            const savedReview = await queryRunner.manager.save(ReviewEntity, newReview);
            
            // 创建Order_Review关联
            const orderReview = new OrderReviewEntity();
            orderReview.orderId = orderId;
            orderReview.reviewId = reviewId;
            orderReview.hospitalId = apiConfig.hospitalId;
            orderReview.systemId = apiConfig.systemId;
            orderReview.apiId = apiConfig.id;
            
            await queryRunner.manager.save(OrderReviewEntity, orderReview);
          }
        }
        
        await queryRunner.commitTransaction();
        this.logger.log(`成功保存所有报告信息: ${orderId}`);
        
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
      
    } catch (error) {
      this.logger.error(`保存报告信息失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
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
      this.logger.log(`开始获取检查项目详情: ${examId}, 订单ID: ${orderId}`);
      const examDetail = await this.fetchExamDetailFromApi(examId, apiConfig);
      
      if (!examDetail || !examDetail.results) {
        this.logger.warn(`无法获取检查项目详情或结果为空: ${examId}`);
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
          `SELECT ID FROM Exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
          [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        if (!examRecord || examRecord.length === 0) {
          this.logger.warn(`找不到检查项目记录: ${examId}`);
          return;
        }
        
        const examMainId = examRecord[0].ID;
        this.logger.log(`检查项目数据库记录ID: ${examMainId}`);
        
        // 更新Exam表中的ReportURL字段
        await queryRunner.query(
          `UPDATE Exam SET Order_ID = ?, ReportURL = ?, Updated_at = NOW() WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
          [orderId, reportUrl, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        // 处理每个结果项
        for (let i = 0; i < examDetail.results.length; i++) {
          const result = examDetail.results[i];
          
          // 获取新的自增ID
          const newIdResult = await queryRunner.query(
            `SELECT MAX(ID) as maxId FROM Exam_Details`
          );
          const newId = newIdResult[0].maxId ? Number(newIdResult[0].maxId) + 1 : 1;
          
          // 检查是否已存在相同结果项 - 添加order_id和Exam_Main_ID作为条件
          const existingDetail = await queryRunner.query(
            `SELECT * FROM Exam_Details 
             WHERE Exam_Main_ID = ? AND Order_ID = ? AND Item_Name = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
            [examMainId, orderInternalId, result.itemName, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          
          if (existingDetail && existingDetail.length > 0) {
            // 更新已存在的记录
            this.logger.debug(`更新检查项目结果: ${result.itemName}`);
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
                existingDetail[0].ID
              ]
            );
          } else {
            // 插入新记录 - 使用Exam_Main_ID关联Exam表的ID字段和订单内部ID
            this.logger.debug(`创建检查项目结果: ${result.itemName}, 检查项目ID: ${examMainId}, 订单内部ID: ${orderInternalId}`);
            await queryRunner.query(
              `INSERT INTO Exam_Details (
               ID, Order_ID, Exam_Main_ID, Item_Name, Text_Value, Diagnosis, Unit, Ref_Range, 
               Hint, Result_Flag, Is_Risk, Sort, hospital_id, system_id, api_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                newId,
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
          }
        }
        
        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`检查项目 ${examId} 的详细结果保存成功，订单ID: ${orderId}，报告下载URL已更新`);
      } catch (error) {
        // 回滚事务
        await queryRunner.rollbackTransaction();
        this.logger.error(`保存检查项目详细结果时发生错误: ${error.message}`);
        throw error;
      } finally {
        // 释放连接
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`获取并保存检查项目详细结果失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
    }
  }

  /**
   * 从API获取检查项目详情
   * @param examId 检查项目ID
   * @param apiConfig 医院API配置
   * @returns 检查项目详情
   */
  async fetchExamDetailFromApi(examId: string, apiConfig: HospitalApiConfig): Promise<any> {
    // 构建API请求URL
    const baseUrl = apiConfig.apiTenantUrl;
    if (!baseUrl) {
      this.logger.error(`医院API配置中缺少API租户URL: ${apiConfig.name}`);
      return null;
    }
    
    // 构建请求URL - 使用GET方式和正确的接口路径
    const examDetailUrl = `${baseUrl}/public/openapi/exam/get?id=${examId}`;
    const headers = {
      'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
    };
    
    this.logger.debug(`请求检查项目详情: ${examDetailUrl}`);
    
    try {
      // 发送GET请求获取检查项目详情
      const examDetailResponse = await axios.get(examDetailUrl, { headers });
      const examDetail = examDetailResponse.data;
      
      if (!examDetail) {
        this.logger.warn(`未找到检查项目 ${examId} 的详情`);
        return null;
      }

      // 检查是否有results数据
      if (!examDetail.results || !Array.isArray(examDetail.results) || examDetail.results.length === 0) {
        this.logger.warn(`检查项目 ${examId} 没有结果数据`);
        return null;
      }
      
      return examDetail;
    } catch (error) {
      this.logger.error(`获取检查项目详情失败: ${error.message}`);
      if (error.response) {
        this.logger.error(`API响应错误: ${JSON.stringify(error.response.data)}`);
      }
      return null;
    }
  }
}