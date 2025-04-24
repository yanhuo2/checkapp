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
      // 检查不同可能的摘要字段名
      const summaries = orderDetail.examSummaries || orderDetail.summaries || [];
      
      if (!orderDetail || !summaries || summaries.length === 0) {
        this.logger.warn(`订单 ${orderDetail?.orderId || orderDetail?.id || 'unknown'} 没有小结数据`);
        this.logger.debug(`订单详情: ${JSON.stringify(orderDetail).substring(0, 500)}...`);
        return;
      }
      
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
          } catch (saveError) {
            this.logger.error(`保存摘要记录失败: ${saveError.message}`, saveError.stack);
            continue; // 继续处理下一条摘要
          }
          
          // 确保有有效的订单ID
          const orderId = orderDetail.orderId || orderDetail.id;
          if (!orderId) {
            this.logger.warn(`没有有效的订单ID，跳过创建关联`);
            continue;
          }
          
          // 创建order-summary关联
          this.logger.debug(`创建订单-摘要关联: ${orderId} -> ${summaryId}`);
          try {
            const orderSummary = this.orderSummaryRepository.create({
              orderId: orderId,
              summaryId: summaryId,
              apiId: apiConfig.id,
              hospitalId: apiConfig.hospitalId,
              systemId: apiConfig.systemId
            });
            
            await this.orderSummaryRepository.save(orderSummary);
            this.logger.debug(`成功创建订单-摘要关联`);
          } catch (relationError) {
            this.logger.error(`创建订单-摘要关联失败: ${relationError.message}`);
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
      
      this.logger.log(`已保存订单 ${orderDetail.orderId || orderDetail.id} 的小结信息`);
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
      const heightWeightHeaders = {
        'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId}`
      };
      
      this.logger.debug(`请求检查项目详情: ${examDetailUrl}`);
      
      // 发送GET请求获取检查项目详情
      const examDetailResponse = await axios.get(examDetailUrl, { headers: heightWeightHeaders });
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
            // 创建新的报告记录，确保reportUrl有值
            const defaultReportUrl = `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${apiConfig.apiTenantId.toUpperCase()}&name=健康报告`;
            
            const newReview = queryRunner.manager.create(ReviewEntity, {
              reviewId: examDetail.id,
              reportUrl: defaultReportUrl,  // 确保reportUrl有值
              hospitalId: apiConfig.hospitalId,
              systemId: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(ReviewEntity, newReview);
            this.logger.debug(`创建新的检查报告记录: ${examDetail.id}`);
            
            // 创建订单-报告关联
            const orderReview = queryRunner.manager.create(OrderReviewEntity, {
              orderId: orderId,
              reviewId: examDetail.id,
              hospitalId: apiConfig.hospitalId,
              systemId: apiConfig.systemId,
              apiId: apiConfig.id
            });
            
            await queryRunner.manager.save(OrderReviewEntity, orderReview);
            this.logger.debug(`创建订单-报告关联: OrderID=${orderId}, ReviewID=${examDetail.id}`);
          }
        }
        
        // 根据身份证号查询客户ID
        let customerDbId = null;
        try {
          const customerResult = await queryRunner.query(
            `SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1`,
            [customerId]  // customerId参数传入的是身份证号
          );
          
          if (customerResult && customerResult.length > 0) {
            customerDbId = customerResult[0].ID;
            this.logger.log(`找到客户记录，Customer_Number=${customerId}, ID=${customerDbId}`);
          } else {
            this.logger.warn(`未找到客户记录，身份证号=${customerId}`);
            return; // 如果找不到客户，无法继续处理体检数据
          }
        } catch (e) {
          this.logger.error(`查询客户记录失败: ${e.message}`);
          return;
        }
        
        // 查询Orders表，获取订单ID
        let orderDbId = null;
        try {
          const orderResult = await queryRunner.query(
            `SELECT ID FROM Orders WHERE Order_Code = ? LIMIT 1`,
            [orderCode]
          );
          
          if (orderResult && orderResult.length > 0) {
            orderDbId = orderResult[0].ID;
            this.logger.log(`找到订单记录，Order_Code=${orderCode}, ID=${orderDbId}`);
          } else {
            this.logger.warn(`未找到订单记录，Order_Code=${orderCode}`);
            return; // 如果找不到订单，无法继续处理
          }
        } catch (e) {
          this.logger.error(`查询订单记录失败: ${e.message}`);
          return;
        }
        
        // 查询是否已存在记录 - 使用customerDbId和orderDbId
        const existingRecord = await queryRunner.manager.query(
          `SELECT * FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ?`,
          [customerDbId, orderDbId]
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
          // 创建新记录 - 使用customerDbId和orderDbId
          this.logger.debug(`创建新的体检记录`);
          
          await queryRunner.manager.query(
            `INSERT INTO Physical_Exam_Record 
             (Customer_ID, Order_ID, exam_date, height, weight, bmi, systolic_pressure, diastolic_pressure)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              customerDbId, // 使用Customer表的主键ID
              orderDbId,    // 使用Orders表的主键ID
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
          const reportUrl = `${baseUrl}/peis/core/public/openapi/exam/download-report?id=${examId}&__tenant=${tenant}`;
          this.logger.debug(`构建检查报告下载URL: ${reportUrl}`);
          
          // 获取新的自增ID
          const newIdResult = await queryRunner.query(
            `SELECT MAX(ID) as maxId FROM exam`
          );
          const newId = newIdResult[0].maxId ? Number(newIdResult[0].maxId) + 1 : 1;
          
          // 检查exam表是否已存在该记录
          const existingExam = await queryRunner.query(
            `SELECT * FROM exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
            [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          
          if (existingExam && existingExam.length > 0) {
            // 更新已存在的记录，保留Order_ID字段，避免覆盖
            this.logger.debug(`更新已存在的检查项目: ${examId}`);
            await queryRunner.query(
              `UPDATE exam SET 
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
              `INSERT INTO exam (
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
          
          // 检查order_exam表中是否已存在关联
          if (orderId) {
            const existingOrderExam = await queryRunner.query(
              `SELECT * FROM order_exam WHERE OrderID = ? AND ExamID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
              [orderId, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
            );
            
            if (!existingOrderExam || existingOrderExam.length === 0) {
              // 创建订单与检查项目的关联
              this.logger.debug(`创建订单与检查项目的关联: OrderID=${orderId}, ExamID=${examId}`);
              await queryRunner.query(
                `INSERT INTO order_exam (OrderID, ExamID, hospital_id, system_id, api_id) 
                 VALUES (?, ?, ?, ?, ?)`,
                [orderId, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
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
      const reportUrl = `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
      this.logger.debug(`构建报告URL (强制使用默认名称): ${reportUrl}`);
      return reportUrl;
    }
    
    const encodedName = encodeURIComponent(finalReportName);
    
    // 按照指定格式构建URL
    const reportUrl = `${baseUrl}/peis/core/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodedName}`;
    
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
      // 首先检查订单是否已经有关联的review
      const existingOrderReviews = await this.orderReviewRepository.find({
        where: { orderId: orderId },
        relations: ['review']
      });
      
      this.logger.debug(`订单 ${orderId} 已有 ${existingOrderReviews.length} 个关联review`);
      
      // 如果已有空的review记录（缺少reportName等字段的记录），获取它们的ID以便更新
      const emptyReviews = existingOrderReviews.filter(or => 
        !or.review?.reportName || !or.review?.status || !or.review?.version || !or.review?.generateDateTime
      );
      
      if (emptyReviews.length > 0) {
        this.logger.log(`发现 ${emptyReviews.length} 条空的review记录，将尝试更新`);
      }
      
      // 获取报告列表
      const reportList = await this.fetchReportList(orderId, apiConfig);
      
      // 记录完整的报告列表用于调试
      this.logger.debug(`报告列表详情: ${JSON.stringify(reportList)}`);
      
      if (!reportList || !reportList.items || reportList.items.length === 0) {
        this.logger.warn(`订单 ${orderId} 没有报告数据，不创建任何记录`);
        return;
      }
      
      this.logger.log(`处理 ${reportList.items.length} 个报告`);
      
      // 确保使用reportList.items进行迭代
      for (const report of reportList.items) {
        // 记录原始报告数据，用于调试
        this.logger.debug(`处理报告详情: ${JSON.stringify(report)}`);
        
        // 直接从API响应获取字段，不设置默认值
        if (!report.name) {
          this.logger.warn(`报告缺少name字段，跳过处理`);
          continue;
        }
        
        const reportName = report.name;
        
        if (!report.status) {
          this.logger.warn(`报告缺少status字段，跳过处理`);
          continue;
        }
        
        const status = report.status;
        
        if (!report.version) {
          this.logger.warn(`报告缺少version字段，跳过处理`);
          continue;
        }
        
        const version = report.version;
        
        // 解析generateDateTime，如果无效则跳过处理
        if (!report.generateDateTime) {
          this.logger.warn(`报告缺少generateDateTime字段，跳过处理`);
          continue;
        }
        
        let generateDateTime: Date;
        try {
          generateDateTime = new Date(report.generateDateTime);
          // 验证日期是否有效
          if (isNaN(generateDateTime.getTime())) {
            this.logger.warn(`无效的generateDateTime值: ${report.generateDateTime}，跳过处理`);
            continue;
          }
        } catch (dateError) {
          this.logger.warn(`解析generateDateTime失败: ${dateError.message}，跳过处理`);
          continue;
        }
        
        // 构建报告URL
        const reportUrl = this.buildReportUrl(orderId, reportName, apiConfig);
        this.logger.debug(`处理报告: ${reportName}, 生成URL: ${reportUrl}`);
        
        // 首先检查是否有空review记录可以更新
        if (emptyReviews.length > 0) {
          // 使用第一条空记录进行更新
          const emptyReview = emptyReviews.shift(); // 取出并移除第一个元素
          if (emptyReview && emptyReview.review) {
            this.logger.log(`更新空的review记录: ${emptyReview.review.reviewId}`);
            
            // 更新review记录
            emptyReview.review.reportName = reportName;
            emptyReview.review.status = status;
            emptyReview.review.version = version;
            emptyReview.review.generateDateTime = generateDateTime;
            emptyReview.review.reportUrl = reportUrl;
            
            await this.reviewRepository.save(emptyReview.review);
            this.logger.log(`已更新review记录: ${emptyReview.review.reviewId} 使用报告: ${reportName}`);
            continue; // 继续处理下一个报告
          }
        }
        
        // 如果没有空记录可更新，检查是否已存在同样报告名和版本的记录
        const existingReviews = await this.reviewRepository.find({
          where: {
            reportName: reportName,
            version: version,
            hospitalId: apiConfig.hospitalId,
            systemId: apiConfig.systemId,
            apiId: apiConfig.id
          },
          relations: ['orderReviews']
        });
        
        // 检查是否已有关联到该订单的报告
        const existingOrderReview = existingReviews.find(review => 
          review.orderReviews?.some(or => or.orderId === orderId)
        );
        
        if (existingOrderReview) {
          this.logger.log(`订单 ${orderId} 已存在名为 ${reportName} 版本为 ${version} 的报告，跳过`);
          continue;
        }
        
        // 生成短ID
        const shortReviewId = this.generateShortReviewId(`${orderId}-${reportName}-${version}`);
        
        // 创建新的review记录
        const review = this.reviewRepository.create({
          reviewId: shortReviewId,
          reportUrl: reportUrl,
          reportName: reportName,
          status: status,
          version: version,
          generateDateTime: generateDateTime,
          hospitalId: apiConfig.hospitalId,
          systemId: apiConfig.systemId,
          apiId: apiConfig.id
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
        this.logger.log(`已为订单 ${orderId} 保存报告: ${reportName}, 版本: ${version}`);
      }
      
      // 清理剩余的空review记录
      if (emptyReviews.length > 0) {
        this.logger.log(`清理 ${emptyReviews.length} 条未使用的空review记录`);
        for (const emptyReview of emptyReviews) {
          if (emptyReview.review) {
            // 删除order-review关联
            await this.orderReviewRepository.delete(emptyReview.ID);
            // 删除review记录
            await this.reviewRepository.delete(emptyReview.review.ID);
          }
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
      const reportUrl = `${baseUrl}/peis/core/public/openapi/exam/download-report?id=${examId}&__tenant=${tenant}`;
      
      // API返回的原始examId用于关联exam_details表
      const apiExamId = examDetail.id || examId;
      
      // 创建数据库事务
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      
      try {
        // 首先查询exam表中该检查项目的记录，仅用于确认检查项目存在
        const examRecord = await queryRunner.query(
          `SELECT ID FROM exam WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
          [examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        if (!examRecord || examRecord.length === 0) {
          this.logger.warn(`找不到检查项目记录: ${examId}`);
          return;
        }
        
        const examMainId = examRecord[0].ID;
        this.logger.log(`检查项目数据库记录ID: ${examMainId}`);
        
        // 更新exam表中的ReportURL字段
        await queryRunner.query(
          `UPDATE exam SET Order_ID = ?, ReportURL = ?, Updated_At = NOW() WHERE Exam_ID = ? AND hospital_id = ? AND system_id = ? AND api_id = ?`,
          [orderId, reportUrl, examId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
        );
        
        // 处理每个结果项
        for (let i = 0; i < examDetail.results.length; i++) {
          const result = examDetail.results[i];
          
          // 获取新的自增ID
          const newIdResult = await queryRunner.query(
            `SELECT MAX(ID) as maxId FROM exam_details`
          );
          const newId = newIdResult[0].maxId ? Number(newIdResult[0].maxId) + 1 : 1;
          
          // 检查是否已存在相同结果项 - 添加order_id和Exam_Main_ID作为条件
          const existingDetail = await queryRunner.query(
            `SELECT * FROM exam_details 
             WHERE Exam_Main_ID = ? AND Order_ID = ? AND Item_Name = ? AND hospital_id = ? AND system_id = ? AND api_id = ? LIMIT 1`,
            [examMainId, orderId, result.itemName, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
          );
          
          if (existingDetail && existingDetail.length > 0) {
            // 更新已存在的记录
            this.logger.debug(`更新检查项目结果: ${result.itemName}`);
            await queryRunner.query(
              `UPDATE exam_details SET 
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
            // 插入新记录 - 使用Exam_Main_ID关联Exam表的ID字段
            this.logger.debug(`创建检查项目结果: ${result.itemName}, 检查项目ID: ${examMainId}, 订单ID: ${orderId}`);
            await queryRunner.query(
              `INSERT INTO exam_details (
               ID, Order_ID, Exam_Main_ID, Item_Name, Text_Value, Diagnosis, Unit, Ref_Range, 
               Hint, Result_Flag, Is_Risk, Sort, hospital_id, system_id, api_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                newId,
                orderId,         // 订单ID
                examMainId,      // 使用Exam表的ID字段作为关联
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
    const examDetailUrl = `${baseUrl}/peis/core/public/openapi/exam/get?id=${examId}`;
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