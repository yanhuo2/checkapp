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
import * as fs from 'fs';
import * as path from 'path';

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

  private async retryRequest<T>(
    fn: () => Promise<T>,
    retryCount = 0,
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (
        retryCount < this.maxRetries &&
        (error?.response?.status === 502 || error?.code === 'ECONNRESET')
      ) {
        this.logger.warn(
          `请求失败，${this.retryDelay / 1000}秒后重试 (${retryCount + 1}/${this.maxRetries})`,
        );
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay));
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
      url,
    });

    const response = await this.retryRequest(() =>
      firstValueFrom(
        this.httpService.post(
          url,
          {
            maxResultCount: 9999,
            skipCount: 0,
            reviewStatuses: ['已完成'],
            reviewStartDateTime: `${startDate}T00:00:00.000Z`,
            reviewEndDateTime: `${endDate}T23:59:59.999Z`,
          },
          { headers },
        ),
      ),
    );

    // 添加团检订单统计日志
    const orderTypes = {};
    response.data?.items?.forEach((item) => {
      const orderType = item.order?.orderType || '未知';
      orderTypes[orderType] = (orderTypes[orderType] || 0) + 1;
    });
    this.logger.debug('Order types distribution:', orderTypes);

    // 记录前几条团检订单的信息
    const groupOrders = response.data?.items
      ?.filter((item) => item.order?.orderType === '团检')
      ?.slice(0, 3);
    if (groupOrders?.length > 0) {
      this.logger.debug(
        'Sample group orders:',
        JSON.stringify(
          groupOrders.map((item) => ({
            orderType: item.order?.orderType,
            checkGroupId: item.order?.checkGroupId,
            checkGroupName: item.order?.checkGroupName,
            orderTime: item.order?.createDateTime,
          })),
          null,
          2,
        ),
      );
    }

    this.logger.debug(
      'Customer list response:',
      JSON.stringify(response.data, null, 2),
    );

    if (!response.data?.items) {
      throw new Error('Invalid response format: missing items array');
    }

    // 验证每个项目的数据结构
    response.data.items.forEach((item, index) => {
      if (!item?.review?.id) {
        this.logger.warn(
          `Item at index ${index} has invalid structure:`,
          JSON.stringify(item, null, 2),
        );
      }
    });

    return response.data;
  }

  private async getReportUrl(orderCode: string): Promise<string> {
    try {
      const baseUrl = this.configService.get<string>('MEDICHECK_BASE_URL');
      const tenant = this.configService.get<string>('MEDICHECK_TENANT');
      const headers = this.authService.getAuthHeaders(tenant);

      const url = `${baseUrl}/apihost/api/ins/report/review-reports/query/list-with-detail?__tenant=${tenant}`;

      const response = await this.retryRequest(() =>
        firstValueFrom(
          this.httpService.post(
            url,
            {
              code: orderCode,
              filter: '',
              companyIds: [],
              checkGroupIds: [],
              checkGroupUnitIds: [],
              startDateTime: null,
              endDateTime: null,
              contactPhone: '',
              orderTypes: [],
              isPrinted: null,
              examTypes: [],
              isVIP: null,
              statuses: ['已完成'],
              generateStatus: ['已生成'],
              maxResultCount: 15,
              skipCount: 0,
            },
            { headers },
          ),
        ),
      );

      if (response.data?.items?.[0]?.fileUrl) {
        return response.data.items[0].fileUrl;
      }

      this.logger.warn(`No report URL found for order code: ${orderCode}`);
      return '';
    } catch (error) {
      this.logger.error(
        `Error getting report URL for order code ${orderCode}: ${error.message}`,
      );
      return '';
    }
  }

  private convertToBeijingTime(utcTimeStr: string): string {
    // 创建一个 UTC 时间的 Date 对象
    const utcDate = new Date(utcTimeStr);
    // 转换为北京时间（UTC+8）
    const beijingDate = new Date(utcDate.getTime() + 8 * 60 * 60 * 1000);
    // 返回格式化的时间字符串 YYYY-MM-DD HH:mm:ss
    return beijingDate.toISOString().replace('T', ' ').slice(0, 19);
  }

  private async getPhysicalExamData(
    orderCode: string,
    customerId: string,
  ): Promise<void> {
    try {
      this.logger.log('==== 开始处理体检数据 ====');
      this.logger.log(`订单号: ${orderCode}, 客户ID: ${customerId}`);

      const tenant = this.configService.get<string>('MEDICHECK_TENANT');
      const token = await this.authService.getToken();

      const url = `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/exam/query/get-order-with-exam?tenantId=${tenant}`;

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      const requestData = {
        orderCode,
        isReturned: false,
        isInCludeMerged: true,
      };

      this.logger.log(`发送请求到: ${url}`);
      this.logger.log(`请求参数: ${JSON.stringify(requestData)}`);

      const response = await this.retryRequest(() =>
        firstValueFrom(this.httpService.post(url, requestData, { headers })),
      );

      this.logger.log(`成功获取体检数据响应`);

      // 提取身高体重等数据
      const physicalData = {
        height: null,
        weight: null,
        bmi: null,
        waist: null,
        hip: null,
        systolic_pressure: null,
        diastolic_pressure: null,
        exam_date: this.convertToBeijingTime(new Date().toISOString()), // 设置默认值为当前时间
      };

      // 遍历检查项目
      if (response.data?.examWithOrderItems) {
        for (const item of response.data.examWithOrderItems) {
          if (item.exam?.name === '身高体重血压腰围臀围' && item.exam.results) {
            this.logger.log(`找到身高体重血压数据`);

            // 获取检查时间，如果有则使用，否则保持默认值
            if (item.exam.executeDateTime) {
              physicalData.exam_date = this.convertToBeijingTime(
                item.exam.executeDateTime,
              );
            }

            this.logger.log(`检查时间: ${physicalData.exam_date}`);

            // 遍历检查结果
            for (const result of item.exam.results) {
              this.logger.log(
                `处理检查项: ${result.itemName}, 值: ${result.textValue}`,
              );

              switch (result.itemName) {
                case '身高':
                  physicalData.height =
                    result.numberValue || parseFloat(result.textValue);
                  break;
                case '体重':
                  physicalData.weight =
                    result.numberValue || parseFloat(result.textValue);
                  break;
                case 'BMI':
                  physicalData.bmi =
                    result.numberValue || parseFloat(result.textValue);
                  break;
                case '腰围':
                  physicalData.waist =
                    result.numberValue ||
                    (result.textValue === '正常'
                      ? null
                      : parseFloat(result.textValue));
                  break;
                case '臀围':
                  physicalData.hip =
                    result.numberValue ||
                    (result.textValue === '正常'
                      ? null
                      : parseFloat(result.textValue));
                  break;
                case '收缩压':
                  physicalData.systolic_pressure =
                    result.numberValue || parseInt(result.textValue);
                  break;
                case '舒张压':
                  physicalData.diastolic_pressure =
                    result.numberValue || parseInt(result.textValue);
                  break;
              }
            }
          }
        }
      }

      this.logger.log(`准备保存数据: ${JSON.stringify(physicalData, null, 2)}`);

      // 获取数据库连接
      const connection = this.customerRepository.manager.connection;
      const queryRunner = connection.createQueryRunner();
      await queryRunner.connect();

      try {
        // 开始事务
        await queryRunner.startTransaction();

        const sql = `INSERT INTO Physical_Exam_Record 
          (customer_id, order_code, exam_date, height, weight, bmi, waist, hip, systolic_pressure, diastolic_pressure) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            height = VALUES(height),
            weight = VALUES(weight),
            bmi = VALUES(bmi),
            waist = VALUES(waist),
            hip = VALUES(hip),
            systolic_pressure = VALUES(systolic_pressure),
            diastolic_pressure = VALUES(diastolic_pressure)`;

        const params = [
          customerId,
          orderCode,
          physicalData.exam_date,
          physicalData.height,
          physicalData.weight,
          physicalData.bmi,
          physicalData.waist,
          physicalData.hip,
          physicalData.systolic_pressure,
          physicalData.diastolic_pressure,
        ];

        this.logger.log(`执行SQL: ${sql}`);
        this.logger.log(`SQL参数: ${JSON.stringify(params)}`);

        await queryRunner.query(sql, params);
        this.logger.log(`数据库插入成功`);

        // 提交事务
        await queryRunner.commitTransaction();
      } catch (dbError) {
        // 如果发生错误，回滚事务
        await queryRunner.rollbackTransaction();
        this.logger.error(`数据库操作失败: ${dbError.message}`);
        this.logger.error(`SQL错误详情: ${JSON.stringify(dbError, null, 2)}`);
        throw dbError;
      } finally {
        // 释放连接
        await queryRunner.release();
      }

      this.logger.log(`==== 体检数据处理完成 ====`);
    } catch (error) {
      this.logger.error(
        `处理体检数据时出错，订单号: ${orderCode}, 错误: ${error.message}`,
      );
      if (error.stack) {
        this.logger.error(`错误堆栈: ${error.stack}`);
      }
      throw error;
    }
  }

  async getCustomerDetail(
    reviewId: string,
    skipCustomerProcessing: boolean = false,
  ): Promise<any> {
    try {
      const baseUrl = this.configService.get<string>('MEDICHECK_BASE_URL');
      const tenant = this.configService.get<string>('MEDICHECK_TENANT');
      const token = await this.authService.getToken();
      const headers = this.authService.getAuthHeaders(tenant);

      const url = `${baseUrl}/apihost/api/ins/reviews/query/get?tenantId=${tenant}&id=${reviewId}`;

      const response = await this.retryRequest(() =>
        firstValueFrom(this.httpService.get(url, { headers })),
      );

      const data = response.data;
      this.logger.debug('API Response data:', JSON.stringify(data, null, 2));

      // 添加团检订单相关的日志
      this.logger.debug('Order Type Info:', {
        orderType: data.order?.orderType,
        checkGroupId: data.order?.checkGroupId,
        checkGroupName: data.order?.checkGroupName,
        orderTime: data.order?.createDateTime,
      });

      if (!data.order?.customerIdentity?.idNumber) {
        this.logger.error(
          'Customer identity data:',
          JSON.stringify(data.order?.customerIdentity, null, 2),
        );
        throw new Error('Customer identity number is missing');
      }

      // 1. 提取客户信息
      const idNumber = data.order.customerIdentity.idNumber;
      const customerName = data.order.customerName || 'Unknown';
      const contactPhone = data.order.contactPhone || '';
      const customerGender = data.order.customerGender || 'Unknown';
      const customerDob = data.order.customerDob || null; // 提取客户出生日期

      this.logger.debug('提取的客户信息:', {
        idNumber,
        customerName,
        contactPhone,
        customerGender,
        customerDob, // 记录生日字段
      });

      // 只有在不跳过客户处理时才处理客户数据
      if (!skipCustomerProcessing) {
        // 修改：先检查客户是否已存在
        const existingCustomer = await this.customerRepository.findOne({
          where: { customer_id: idNumber },
        });

        if (existingCustomer) {
          // 客户已存在，更新客户信息
          this.logger.log(`更新已存在的客户信息，身份证号: ${idNumber}`);
          await this.customerRepository.update(
            { customer_id: idNumber },
            {
              name: customerName,
              phone: contactPhone,
              gender: customerGender,
              birthday: customerDob, // 更新生日字段
            },
          );
        } else {
          // 客户不存在，创建新客户
          this.logger.log(`创建新客户，身份证号: ${idNumber}`);
          await this.customerRepository.save({
            customer_id: idNumber,
            name: customerName,
            phone: contactPhone,
            gender: customerGender,
            birthday: customerDob, // 添加生日字段
          });
        }
      }

      // 2. 保存订单信息，使用转换后的北京时间
      const orderTime = this.convertToBeijingTime(
        data.order.createDateTime || new Date().toISOString(),
      );
      await this.orderRepository.query(
        `INSERT INTO Orders (OrderID, UserID, Order_Code, Order_Time, Order_Type, Check_Group_ID, Check_Group_Name) 
         VALUES (?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
           UserID = VALUES(UserID),
           Order_Code = VALUES(Order_Code),
           Order_Time = VALUES(Order_Time),
           Order_Type = VALUES(Order_Type),
           Check_Group_ID = VALUES(Check_Group_ID),
           Check_Group_Name = VALUES(Check_Group_Name)`,
        [
          data.order.id,
          idNumber,
          data.order.code || '',
          orderTime,
          data.order.orderType || null,
          data.order.checkGroupId || null,
          data.order.checkGroupName || null,
        ],
      );

      // 3. 获取报告URL并保存评审信息
      const reportURL = await this.getReportUrl(data.order.code);
      await this.reviewRepository.query(
        `INSERT INTO Review (OrderID, reviewId, ReportURL) 
         VALUES (?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
           OrderID = VALUES(OrderID),
           ReportURL = VALUES(ReportURL)`,
        [data.order.id, reviewId, reportURL],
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
             ON DUPLICATE KEY UPDATE 
               diagnosisCode = VALUES(diagnosisCode),
               diagnosisName = VALUES(diagnosisName),
               summaryAdvise = VALUES(summaryAdvise),
               consultAdvise = VALUES(consultAdvise)`,
            [
              summary.id,
              summary.diagnosisCode?.trim() || '',
              summary.diagnosisName?.trim() || '',
              summary.summaryAdvise?.trim() || '',
              summary.consultAdvise?.trim() || '',
            ],
          );
          summaryCount++;

          // 保存评审和摘要的关系
          await this.reviewSummaryRepository.query(
            `INSERT IGNORE INTO Review_Summary (ReviewID, SummaryID) 
             VALUES (?, ?)`,
            [reviewId, summary.id],
          );

          // 处理检查项目
          if (summary.exams?.items && Array.isArray(summary.exams.items)) {
            for (const exam of summary.exams.items) {
              // 保存检查项目
              await this.examRepository.query(
                `INSERT INTO Exam (examId, examName) 
                 VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE 
                   examName = VALUES(examName)`,
                [exam.examId, exam.examName || ''],
              );
              examCount++;

              // 保存摘要和检查项目的关系
              await this.summaryExamRepository.query(
                `INSERT IGNORE INTO Summary_Exam (summaryID, examId) 
                 VALUES (?, ?)`,
                [summary.id, exam.examId],
              );
            }
          }
        }
      }

      // After saving order information, fetch physical exam data
      await this.getPhysicalExamData(data.order.code, idNumber);

      return {
        success: true,
        summaryCount,
        examCount,
        message: `Successfully processed customer detail for review ${reviewId}`,
      };
    } catch (error) {
      this.logger.error(
        `获取客户详情失败 (reviewId: ${reviewId}): ${error.message}`,
      );
      throw error;
    }
  }

  async syncAllCustomerDataWithStats(startDate: string, endDate: string) {
    try {
      const stats = {
        totalCustomers: 0,
        totalOrders: 0,
        totalReviews: 0,
        totalSummaries: 0,
        totalExams: 0,
        newCustomers: 0,
        newOrders: 0,
        newReviews: 0,
        newSummaries: 0,
        newExams: 0,
      };

      // 获取客户列表
      const response = await this.getCustomerList(startDate, endDate);
      const customerList = response.items || [];
      stats.totalCustomers = customerList.length;

      for (const item of customerList) {
        try {
          // 从 item 中提取客户信息
          const customer = {
            customer_id: item.order?.customerIdentity?.idNumber,
            name: item.order?.customerName || 'Unknown',
            phone: item.order?.contactPhone || '',
            gender: item.order?.customerGender || 'Unknown',
            birthday: item.order?.customerDob || null, // 添加生日字段
          };

          this.logger.debug('同步客户数据:', {
            customer_id: customer.customer_id,
            name: customer.name,
            phone: customer.phone,
            gender: customer.gender,
            birthday: customer.birthday, // 记录生日字段
          });

          if (!customer.customer_id) {
            this.logger.warn(
              '跳过缺少客户ID的数据:',
              JSON.stringify(item, null, 2),
            );
            continue;
          }

          // 修改：先检查客户是否已存在
          const existingCustomer = await this.customerRepository.findOne({
            where: { customer_id: customer.customer_id },
          });

          if (existingCustomer) {
            // 客户已存在，更新客户信息
            this.logger.log(
              `更新已存在的客户信息，身份证号: ${customer.customer_id}`,
            );
            await this.customerRepository.update(
              { customer_id: customer.customer_id },
              {
                name: customer.name,
                phone: customer.phone,
                gender: customer.gender,
                birthday: customer.birthday, // 更新生日字段
              },
            );
          } else {
            // 客户不存在，创建新客户
            this.logger.log(`创建新客户，身份证号: ${customer.customer_id}`);
            await this.customerRepository.save(customer);
            stats.newCustomers++;
          }

          // 检查订单是否已存在
          if (item.order && item.review) {
            stats.totalOrders++;

            const existingOrder = await this.orderRepository.findOne({
              where: { OrderID: item.order.id },
            });

            if (!existingOrder) {
              stats.newOrders++;
              // 获取并保存体检报告详情
              const reviewData = await this.getCustomerDetail(
                item.review.id,
                true,
              );
              if (reviewData) {
                stats.totalReviews++;
                stats.newReviews++;

                // 更新统计信息
                if (reviewData.summaryCount) {
                  stats.totalSummaries += reviewData.summaryCount;
                  stats.newSummaries += reviewData.summaryCount;
                }
                if (reviewData.examCount) {
                  stats.totalExams += reviewData.examCount;
                  stats.newExams += reviewData.examCount;
                }
              }
            }
          }
        } catch (error) {
          this.logger.error(
            `处理客户数据时出错: ${error.message}`,
            error.stack,
          );
          continue; // 继续处理下一个客户
        }
      }

      return {
        message: '数据同步完成',
        stats: {
          customers: `${stats.newCustomers}/${stats.totalCustomers}`,
          orders: `${stats.newOrders}/${stats.totalOrders}`,
          reviews: `${stats.newReviews}/${stats.totalReviews}`,
          summaries: `${stats.newSummaries}/${stats.totalSummaries}`,
          exams: `${stats.newExams}/${stats.totalExams}`,
        },
      };
    } catch (error) {
      this.logger.error('数据同步过程中发生错误:', error);
      throw error;
    }
  }

  async clearData(): Promise<void> {
    const queryRunner =
      this.summaryRepository.manager.connection.createQueryRunner();

    try {
      this.logger.log('开始清除所有数据...');

      // 开始事务
      await queryRunner.connect();
      await queryRunner.startTransaction();

      // 删除所有表的数据
      const tables = [
        'Review_Summary',
        'Summary_Exam',
        'Review',
        'Summary',
        'Exam',
        'Orders',
        'Customer',
      ];

      // 临时禁用外键约束
      await queryRunner.query('SET FOREIGN_KEY_CHECKS = 0');

      for (const table of tables) {
        try {
          this.logger.debug(`正在清除 ${table} 表数据...`);
          await queryRunner.query(`TRUNCATE TABLE ${table}`);
          this.logger.debug(`${table} 表数据已清除`);
        } catch (err) {
          this.logger.error(`清除 ${table} 表数据时出错:`, err.message);
          throw err;
        }
      }

      // 重新启用外键约束
      await queryRunner.query('SET FOREIGN_KEY_CHECKS = 1');

      // 提交事务
      await queryRunner.commitTransaction();

      this.logger.log('所有数据已清除');
    } catch (error) {
      // 如果发生错误，回滚事务
      await queryRunner.rollbackTransaction();
      this.logger.error(`清除数据失败: ${error.message}`, error.stack);
      throw new Error(`清除数据失败: ${error.message}`);
    } finally {
      // 释放查询运行器
      await queryRunner.release();
    }
  }
}
