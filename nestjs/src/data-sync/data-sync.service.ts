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
import { delay } from 'rxjs/operators';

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

      const idNumber = data.order.customerIdentity.idNumber;
      this.logger.debug(`Processing customer with ID number: ${idNumber}`);

      // 使用原生 SQL 保存客户信息，确保使用身份证号作为 customer_id
      const customerInsertQuery = `INSERT INTO Customer (customer_id, name, phone, gender) 
         VALUES (?, ?, ?, ?) 
         ON CONFLICT(customer_id) 
         DO UPDATE SET 
           name = excluded.name,
           phone = excluded.phone,
           gender = excluded.gender`;
      
      const customerParams = [
        idNumber,  // 使用身份证号作为 customer_id
        data.order.customerName || 'Unknown', 
        data.order.contactPhone || '', 
        data.order.customerGender || 'Unknown'
      ];

      this.logger.debug('Customer insert query:', customerInsertQuery);
      this.logger.debug('Customer parameters:', customerParams);

      await this.customerRepository.query(customerInsertQuery, customerParams);

      // 查询保存的客户信息
      const customer = await this.customerRepository.findOne({
        where: { customer_id: idNumber }
      });
      this.logger.debug('Saved customer:', JSON.stringify(customer, null, 2));

      // 使用原生 SQL 保存订单信息，确保使用身份证号作为 UserID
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
          idNumber,  // 使用身份证号作为 UserID
          data.order.code || '', 
          new Date(data.order.createDateTime || Date.now())
        ]
      );

      // 查询保存的订单信息
      const savedOrder = await this.orderRepository.query(
        `SELECT * FROM Orders WHERE OrderID = ?`,
        [data.order.id]
      );
      
      if (!savedOrder || !savedOrder[0]) {
        throw new Error(`Order not found after save: ${data.order.id}`);
      }
      this.logger.debug('Saved order:', JSON.stringify(savedOrder[0], null, 2));

      // 使用原生 SQL 保存评审信息，确保 OrderID 是整数
      await this.reviewRepository.query(
        `INSERT INTO Review (OrderID, reviewId, ReportURL) 
         VALUES (?, ?, ?) 
         ON CONFLICT(reviewId) 
         DO UPDATE SET 
           OrderID = ?,
           ReportURL = ?`,
        [savedOrder[0].ID, data.id, data.guideFileUrl || '', savedOrder[0].ID, data.guideFileUrl || '']
      );

      // 查询保存的评审信息
      const review = await this.reviewRepository.query(
        `SELECT * FROM Review WHERE reviewId = ?`,
        [data.id]
      );
      this.logger.debug('Saved review:', JSON.stringify(review[0], null, 2));

      return {
        customer,
        order: savedOrder[0],
        review: review[0],
        summaryCount: 0,
        examCount: 0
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
          const result = await this.getCustomerDetail(item.review.id);
          stats.successCount++;
          stats.summaryCount += result.summaryCount;
          stats.examCount += result.examCount;
          stats.details.push({
            reviewId: item.review.id,
            status: 'success',
            customer: result.customer.name,
            summaryCount: result.summaryCount,
            examCount: result.examCount
          });
          this.logger.log(`Synced customer data for review ${item.review.id}`);
        } catch (error) {
          stats.failCount++;
          stats.details.push({
            reviewId: item.review.id,
            status: 'failed',
            error: error.message
          });
          this.logger.error(`Failed to sync customer detail for review ${item.review.id}:`, error.message);
        }
      }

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
} 