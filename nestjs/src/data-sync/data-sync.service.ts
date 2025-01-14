import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from './auth.service';
import { CustomerEntity } from './entities/customer.entity';
import { OrderEntity } from './entities/order.entity';
import { ReviewEntity } from './entities/review.entity';
import { SummaryEntity } from './entities/summary.entity';
import { ExamEntity } from './entities/exam.entity';
import { SummaryExamEntity } from './entities/summary-exam.entity';
import { ReviewSummaryEntity } from './entities/review-summary.entity';

@Injectable()
export class DataSyncService {
  private readonly logger = new Logger(DataSyncService.name);
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2秒

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    @InjectRepository(SummaryEntity)
    private readonly summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(ExamEntity)
    private readonly examRepository: Repository<ExamEntity>,
    @InjectRepository(SummaryExamEntity)
    private readonly summaryExamRepository: Repository<SummaryExamEntity>,
    @InjectRepository(ReviewSummaryEntity)
    private readonly reviewSummaryRepository: Repository<ReviewSummaryEntity>,
  ) {}

  private async retryRequest<T>(fn: () => Promise<T>, retryCount = 0): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retryCount < this.maxRetries && (error?.response?.status === 502 || error?.code === 'ECONNRESET')) {
        this.logger.warn(`请求失败，${this.retryDelay / 1000}秒后重试 (${retryCount + 1}/${this.maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryRequest(fn, retryCount + 1);
      }
      throw error;
    }
  }

  private async getCustomerList(startDate: string, endDate: string) {
    const baseUrl = this.configService.get<string>('MEDICHECK_BASE_URL');
    const tenant = this.configService.get<string>('MEDICHECK_TENANT');
    
    if (!baseUrl || !tenant) {
      throw new Error('Missing required environment variables');
    }

    const token = await this.authService.getToken();
    const headers = this.authService.getAuthHeaders(tenant);

    const url = `${baseUrl}/apihost/api/ins/reviews/query/list-with-order?__tenant=${tenant}`;
    
    this.logger.debug('Fetching customer list with params:', {
      startDate,
      endDate,
      url
    });

    const response = await this.retryRequest(() => 
      firstValueFrom(
        this.httpService.post(url, {
          maxResultCount: 100,
          skipCount: 0,
          reviewStatuses: ["已完成"],
          reviewStartDateTime: `${startDate}T00:00:00.000Z`,
          reviewEndDateTime: `${endDate}T23:59:59.999Z`
        }, { headers })
      )
    );

    this.logger.debug('Customer list response:', JSON.stringify(response.data, null, 2));

    if (!response.data?.items) {
      throw new Error('Invalid response format: missing items array');
    }

    // 验证每个项目的数据结构
    response.data.items.forEach((item, index) => {
      if (!item?.review?.id) {
        this.logger.warn(`Item at index ${index} has invalid structure:`, JSON.stringify(item, null, 2));
      }
    });

    return response.data;
  }

  async getCustomerDetail(reviewId: string): Promise<any> {
    try {
      const baseUrl = this.configService.get<string>('MEDICHECK_BASE_URL');
      const tenant = this.configService.get<string>('MEDICHECK_TENANT');
      const token = await this.authService.getToken();
      const headers = this.authService.getAuthHeaders(tenant);

      const url = `${baseUrl}/apihost/api/ins/reviews/query/get?tenantId=${tenant}&id=${reviewId}`;
      
      const response = await this.retryRequest(() =>
        firstValueFrom(
          this.httpService.get(url, { headers })
        )
      );

      const data = response.data;
      this.logger.debug('API Response data:', JSON.stringify(data, null, 2));
      
      if (!data.order?.customerIdentity?.idNumber) {
        this.logger.error('Customer identity data:', JSON.stringify(data.order?.customerIdentity, null, 2));
        throw new Error('Customer identity number is missing');
      }

      // 1. 保存客户信息
      const idNumber = data.order.customerIdentity.idNumber;
      const customerName = data.order.customerName || 'Unknown';
      const contactPhone = data.order.contactPhone || '';
      const customerGender = data.order.customerGender || 'Unknown';

      // 保存或更新客户信息
      await this.customerRepository.query(
        `INSERT INTO Customer (customer_id, name, phone, gender) 
         VALUES (?, ?, ?, ?) 
         ON CONFLICT(customer_id) 
         DO UPDATE SET 
           name = excluded.name,
           phone = excluded.phone,
           gender = excluded.gender`,
        [idNumber, customerName, contactPhone, customerGender]
      );

      // 2. 保存订单信息
      await this.orderRepository.query(
        `INSERT INTO Orders (OrderID, UserID, Order_Code, Order_Time) 
         VALUES (?, ?, ?, ?) 
         ON CONFLICT(OrderID) 
         DO UPDATE SET 
           UserID = excluded.UserID,
           Order_Code = excluded.Order_Code,
           Order_Time = excluded.Order_Time`,
        [
          data.order.id, 
          idNumber,
          data.order.code || '', 
          new Date(data.order.createDateTime || Date.now()).toISOString().split('T')[0]
        ]
      );

      // 3. 保存评审信息
      const reportURL = data.order.guideFileUrl || '';
      await this.reviewRepository.query(
        `INSERT INTO Review (OrderID, reviewId, ReportURL) 
         VALUES (?, ?, ?) 
         ON CONFLICT(reviewId) 
         DO UPDATE SET 
           OrderID = ?,
           ReportURL = ?`,
        [data.order.id, reviewId, reportURL, data.order.id, reportURL]
      );

      // 4. 处理摘要和检查项目
      let summaryCount = 0;
      let examCount = 0;

      if (data.summaries && Array.isArray(data.summaries)) {
        for (const summary of data.summaries) {
          // 保存摘要信息
          await this.summaryRepository.query(
            `INSERT INTO Summary (summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise) 
             VALUES (?, ?, ?, ?, ?) 
             ON CONFLICT(summaryID) 
             DO UPDATE SET 
               diagnosisCode = excluded.diagnosisCode,
               diagnosisName = excluded.diagnosisName,
               summaryAdvise = excluded.summaryAdvise,
               consultAdvise = excluded.consultAdvise`,
            [
              summary.id,
              summary.diagnosisCode?.trim() || '',
              summary.diagnosisName?.trim() || '',
              summary.summaryAdvise?.trim() || '',
              summary.consultAdvise?.trim() || ''
            ]
          );
          summaryCount++;

          // 保存评审和摘要的关系
          await this.reviewSummaryRepository.query(
            `INSERT INTO Review_Summary (ReviewID, SummaryID) 
             VALUES (?, ?)
             ON CONFLICT(ReviewID, SummaryID) DO NOTHING`,
            [reviewId, summary.id]
          );

          // 处理检查项目
          if (summary.exams?.items && Array.isArray(summary.exams.items)) {
            for (const exam of summary.exams.items) {
              // 保存检查项目
              await this.examRepository.query(
                `INSERT INTO Exam (examId, examName) 
                 VALUES (?, ?) 
                 ON CONFLICT(examId) 
                 DO UPDATE SET 
                   examName = excluded.examName`,
                [exam.examId, exam.examName || '']
              );
              examCount++;

              // 保存摘要和检查项目的关系
              await this.summaryExamRepository.query(
                `INSERT OR IGNORE INTO Summary_Exam (summaryID, examId) 
                 VALUES (?, ?)`,
                [summary.id, exam.examId]
              );
            }
          }
        }
      }

      return {
        success: true,
        summaryCount,
        examCount,
        message: `Successfully processed customer detail for review ${reviewId}`
      };

    } catch (error) {
      this.logger.error(`获取客户详情失败 (reviewId: ${reviewId}): ${error.message}`);
      throw error;
    }
  }

  async syncAllCustomerDataWithStats(startDate: string, endDate: string) {
    try {
      // 获取 token（通过 AuthService 自动处理）
      await this.authService.getToken();
      this.logger.log('Successfully obtained token');

      // 获取客户列表
      const customerData = await this.getCustomerList(startDate, endDate);
      this.logger.log(`Found ${customerData.items.length} customers to sync`);

      const stats = {
        totalCustomers: customerData.items.length,
        successCount: 0,
        failCount: 0,
        details: [],
        summaryCount: 0,
        examCount: 0,
        dateRange: {
          startDate,
          endDate
        }
      };

      // 同步每个客户的数据
      for (const item of customerData.items) {
        try {
          this.logger.debug('Processing review:', JSON.stringify(item, null, 2));
          
          if (!item?.review?.id) {
            throw new Error('Review ID is missing in the response');
          }

          const result = await this.getCustomerDetail(item.review.id);
          stats.successCount++;
          stats.summaryCount += result.summaryCount || 0;
          stats.examCount += result.examCount || 0;
          stats.details.push({
            reviewId: item.review.id,
            status: 'success',
            summaryCount: result.summaryCount || 0,
            examCount: result.examCount || 0
          });
          this.logger.log(`Successfully synced customer data for review ${item.review.id}`);
        } catch (error) {
          stats.failCount++;
          this.logger.error('Error processing review:', {
            reviewId: item.review?.id,
            error: error.message,
            stack: error.stack,
            item: JSON.stringify(item, null, 2)
          });
          stats.details.push({
            reviewId: item.review?.id,
            status: 'failed',
            error: error.message
          });
        }
      }

      // 修正成功计数（之前的逻辑有误）
      stats.successCount = stats.details.filter(d => d.status === 'success').length;
      stats.failCount = stats.details.filter(d => d.status === 'failed').length;

      return {
        success: true,
        message: `Sync completed for date range ${startDate} to ${endDate}`,
        stats
      };
    } catch (error) {
      this.logger.error('Failed to sync customer data:', error.message);
      return {
        success: false,
        message: `Sync failed: ${error.message}`,
        error: error.message
      };
    }
  }

  async clearAllData(): Promise<{ message: string }> {
    try {
      this.logger.log('开始清除所有数据...');

      // 按照关系依赖顺序清除数据
      await this.reviewSummaryRepository.query('DELETE FROM Review_Summary');
      await this.summaryExamRepository.query('DELETE FROM Summary_Exam');
      await this.reviewRepository.query('DELETE FROM Review');
      await this.summaryRepository.query('DELETE FROM Summary');
      await this.examRepository.query('DELETE FROM Exam');
      await this.orderRepository.query('DELETE FROM Orders');
      await this.customerRepository.query('DELETE FROM Customer');

      this.logger.log('所有数据已清除');
      return { message: '所有数据已成功清除' };
    } catch (error) {
      this.logger.error(`清除数据失败: ${error.message}`);
      throw new Error(`清除数据失败: ${error.message}`);
    }
  }
}