import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection, Like } from 'typeorm';
import { AuthService } from './auth.service';
import { CustomerEntity } from './entities/customer.entity';
import { OrderEntity } from './entities/order.entity';
import { ReviewEntity } from './entities/review.entity';
import { SummaryEntity } from './entities/summary.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { OrderSummaryEntity } from './entities/order-summary.entity';
import { CustomerPhoneEntity } from './entities/customer-phone.entity';
import * as fs from 'fs';
import * as path from 'path';
import { IdMapper } from './utils/id-mapper';

@Injectable()
export class DataSyncService {
  private readonly logger = new Logger(DataSyncService.name);
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2秒
  
  // 余干县人民医院体软系统配置
  private readonly hospitalConfig: any;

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
    @InjectRepository(OrderReviewEntity)
    private readonly orderReviewRepository: Repository<OrderReviewEntity>,
    @InjectRepository(OrderSummaryEntity)
    private readonly orderSummaryRepository: Repository<OrderSummaryEntity>,
    @InjectRepository(CustomerPhoneEntity)
    private readonly customerPhoneRepository: Repository<CustomerPhoneEntity>,
    private readonly connection: Connection,
  ) {
    // 初始化医院配置
    this.hospitalConfig = {
      hospitalId: 1, // 余干县人民医院ID
      systemId: 3,   // 体软系统ID
      apiId: 22,     // API数据源ID 
      tag: 'ygxrmyy', // 数据源标识
      baseUrl: this.configService.get('YGXRMYY_API_URL') || 'https://api.example.com',
      apiKey: this.configService.get('YGXRMYY_API_KEY') || 'your-api-key'
    };
  }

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

  /**
   * 处理体检数据，添加到Order_Exam表
   * @param orderCode 订单编号
   * @param idNumber 客户身份证号
   */
  private async getPhysicalExamData(orderCode: string, idNumber: string): Promise<void> {
    try {
      this.logger.log('==== 开始处理体检数据 ====');
      this.logger.log(`订单号: ${orderCode}, 客户身份证号: ${idNumber}`);

      // 先根据身份证号查找客户ID
      const customer = await this.customerRepository.findOne({
        where: { customerNumber: idNumber }
      });
      
      if (!customer) {
        this.logger.error(`找不到客户，身份证号: ${idNumber}`);
        return;
      }
      
      const customerId = customer.ID; // 获取客户在数据库中的ID
      
      const tenant = this.configService.get<string>('MEDICHECK_TENANT');
      const token = await this.authService.getToken();
      const reportBaseUrl = this.configService.get<string>('REPORT_BASE_URL');
      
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

      // 获取数据库连接和开始事务
      const connection = this.customerRepository.manager.connection;
      const queryRunner = connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // 查询Orders表，获取订单ID - 使用内部ID(int)
        let orderId = null;
        try {
          const orderResult = await queryRunner.query(
            `SELECT ID FROM Orders WHERE Order_Code = ? LIMIT 1`,
            [orderCode]
          );
          
          if (orderResult && orderResult.length > 0) {
            orderId = orderResult[0].ID;
            this.logger.log(`找到订单记录，Order_Code=${orderCode}, ID=${orderId}`);
          } else {
            this.logger.warn(`未找到订单记录，Order_Code=${orderCode}`);
          }
        } catch (e) {
          this.logger.error(`查询订单记录失败: ${e.message}`);
        }

        // 创建ID映射工具
        const idMapper = new IdMapper(queryRunner);

        // 遍历检查项目
        if (response.data?.examWithOrderItems) {
          this.logger.log(`处理 ${response.data.examWithOrderItems.length} 个检查项目`);
          
          for (const item of response.data.examWithOrderItems) {
            const exam = item.exam;
            if (!exam) continue;
            
            // 处理身高体重血压数据
            if (exam.name === '身高体重血压腰围臀围' && exam.results) {
              this.logger.log(`找到身高体重血压数据`);
              
              // 获取检查时间，如果有则使用，否则保持默认值
              if (exam.executeDateTime) {
                physicalData.exam_date = this.convertToBeijingTime(exam.executeDateTime);
              }

              this.logger.log(`检查时间: ${physicalData.exam_date}`);

              // 遍历检查结果
              for (const result of exam.results) {
                this.logger.log(`处理检查项: ${result.itemName}, 值: ${result.textValue}`);
                
                switch(result.itemName) {
                  case '身高':
                    physicalData.height = result.numberValue || parseFloat(result.textValue);
                    break;
                  case '体重':
                    physicalData.weight = result.numberValue || parseFloat(result.textValue);
                    break;
                  case 'BMI':
                    physicalData.bmi = result.numberValue || parseFloat(result.textValue);
                    break;
                  case '腰围':
                    physicalData.waist = result.numberValue || 
                      (result.textValue === '正常' ? null : parseFloat(result.textValue));
                    break;
                  case '臀围':
                    physicalData.hip = result.numberValue || 
                      (result.textValue === '正常' ? null : parseFloat(result.textValue));
                    break;
                  case '收缩压':
                    physicalData.systolic_pressure = result.numberValue || parseInt(result.textValue);
                    break;
                  case '舒张压':
                    physicalData.diastolic_pressure = result.numberValue || parseInt(result.textValue);
                    break;
                }
              }
            }
            
            // 保存检查项目到 Exam 表
            this.logger.log(`保存检查项目: ${exam.name}`);
            
            // 查找PDF报告URL
            let reportUrl = '';
            if (exam.attachments && exam.attachments.items) {
              const pdfAttachment = exam.attachments.items.find(item => item.fileType === '.pdf');
              if (pdfAttachment && pdfAttachment.url) {
                reportUrl = `${reportBaseUrl}${pdfAttachment.url}`;
                this.logger.log(`找到PDF报告URL: ${reportUrl}`);
              }
            }
            
            const examId = exam.unionId;
            const examName = exam.unionName || exam.name;
            const reportDateTime = exam.reportDateTime ? new Date(exam.reportDateTime) : null;
            const reviewDateTime = exam.reviewDateTime ? new Date(exam.reviewDateTime) : null;
            const externalOrderId = response.data.order?.id; // 外部系统的订单ID (UUID字符串)
            
            if (!externalOrderId) {
              this.logger.warn(`找不到外部订单ID，跳过检查项目保存`);
              continue;
            }
            
            // 生成唯一的exam记录ID，使用订单ID + 检查项目ID的组合
            const uniqueExamId = `${externalOrderId}_${examId}`;
            this.logger.log(`生成唯一检查项目ID: ${uniqueExamId}`);
            
            // 检查是否已存在该检查项目
            const existingExam = await queryRunner.query(
              `SELECT * FROM Exam WHERE Exam_ID = ? LIMIT 1`,
              [uniqueExamId]
            );
            
            if (existingExam && existingExam.length > 0) {
              // 更新已存在的记录
              this.logger.log(`更新检查项目: ${examName}`);
              await queryRunner.query(
                `UPDATE Exam SET 
                  Exam_Name = ?,
                  Report_Datetime = ?,
                  Review_Datetime = ?,
                  ReportURL = ?,
                  Updated_at = NOW()
                WHERE Exam_ID = ?`,
                [examName, reportDateTime, reviewDateTime, reportUrl, uniqueExamId]
              );
            } else {
              // Exam表的ID是自增的，不需要手动指定
              // 新增检查项目
              this.logger.log(`新增检查项目: ${examName}`);
              try {
                await queryRunner.query(
                  `INSERT INTO Exam (
                    Order_ID, Exam_ID, Exam_Name, Report_Datetime, Review_Datetime, 
                    ReportURL, hospital_id, system_id, api_id, Created_at, Updated_at
                  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
                  [externalOrderId, uniqueExamId, examName, reportDateTime, reviewDateTime, reportUrl, 1, 3, 22]
                );
              } catch (error) {
                this.logger.error(`数据库操作失败: ${error.message}`);
                this.logger.error(`SQL错误详情: ${JSON.stringify(error, null, 2)}`);
                throw error;
              }
            }
            
            // 使用ID映射工具创建订单-检查项目关联
            // 获取检查项目内部ID
            const examEntryId = await idMapper.getExamInternalId(uniqueExamId);
            
            if (orderId && examEntryId) {
              // 创建Order_Exam关联，已经处理了ID转换
              const relationCreated = await idMapper.createOrderExamRelation(
                externalOrderId, 
                uniqueExamId, 
                1, 3, 22
              );
              
              if (!relationCreated) {
                this.logger.warn(`无法创建订单-检查项目关联`);
              }
            }
            
            // 保存检查项目详情
            if (exam.results && exam.results.length > 0 && examEntryId) {
              this.logger.log(`保存 ${exam.results.length} 个检查结果项`);
              
              for (const result of exam.results) {
                // 使用已获取的检查项目内部ID
                const examMainId = examEntryId;
                
                // 检查是否已存在该检查项目结果
                const existingDetail = await queryRunner.query(
                  `SELECT * FROM Exam_Details WHERE Exam_Main_ID = ? AND Item_Name = ? LIMIT 1`,
                  [examMainId, result.itemName]
                );
                
                if (existingDetail && existingDetail.length > 0) {
                  // 更新已存在的结果
                  await queryRunner.query(
                    `UPDATE Exam_Details SET 
                      Text_Value = ?,
                      Unit = ?,
                      Ref_Range = ?,
                      Result_Flag = ?,
                      Is_Risk = ?,
                      Diagnosis = ?,
                      Hint = ?
                    WHERE ID = ?`,
                    [
                      result.textValue,
                      result.unit,
                      result.refRange,
                      result.resultFlag,
                      result.isRisk ? 1 : 0,
                      result.diagnosis,
                      result.hint,
                      existingDetail[0].ID
                    ]
                  );
                } else {
                  // Exam_Details表ID是自增的，不需要手动指定
                  // 插入新的结果
                  try {
                    await queryRunner.query(
                      `INSERT INTO Exam_Details (
                        Order_ID, Exam_Main_ID, Item_Name, Text_Value, Diagnosis, Unit, Ref_Range, Hint, 
                        Result_Flag, Is_Risk, Sort, hospital_id, system_id, api_id
                      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                      [
                        orderId, // 使用内部Order_ID (int)
                        examMainId, // 使用内部Exam_Main_ID (int)
                        result.itemName,
                        result.textValue,
                        result.diagnosis,
                        result.unit,
                        result.refRange,
                        result.hint,
                        result.resultFlag,
                        result.isRisk ? 1 : 0,
                        result.sort,
                        1, 3, 22
                      ]
                    );
                  } catch (error) {
                    this.logger.error(`插入检查结果项失败: ${error.message}`);
                    this.logger.error(`SQL错误详情: ${JSON.stringify(error, null, 2)}`);
                    throw error;
                  }
                }
              }
            }
          }
        }
        
        // 保存身高体重血压等数据
        this.logger.log(`准备保存身高体重血压数据: ${JSON.stringify(physicalData, null, 2)}`);
        
        const sql = `INSERT INTO Physical_Exam_Record 
          (Customer_ID, Order_ID, exam_date, height, weight, bmi, waist, hip, systolic_pressure, diastolic_pressure) 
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
          customerId, // 使用客户ID
          orderId, // 使用Orders表的主键ID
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
        this.logger.log(`身高体重血压数据保存成功`);

        // 提交事务
        await queryRunner.commitTransaction();
        this.logger.log(`所有数据库操作已提交`);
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
      let customerDbId = null;
      
      if (!skipCustomerProcessing) {
        // 修改：先检查客户是否已存在
        const existingCustomer = await this.customerRepository.findOne({
          where: { customerNumber: idNumber }
        });

        if (existingCustomer) {
          // 客户已存在，更新客户信息
          this.logger.log(`更新已存在的客户信息，身份证号: ${idNumber}`);
          await this.customerRepository.update(
            { customerNumber: idNumber },
            {
              name: customerName,
              gender: customerGender,
              birthday: customerDob, // 更新生日字段
            },
          );
          
          customerDbId = existingCustomer.ID; // 保存客户的数据库ID
          
          // 更新手机号
          if (contactPhone) {
            await this.saveCustomerPhone(existingCustomer.ID, contactPhone);
          }
        } else {
          // 客户不存在，创建新客户
          this.logger.log(`创建新客户，身份证号: ${idNumber}`);
          const newCustomer = await this.customerRepository.save({
            customerNumber: idNumber,
            name: customerName,
            gender: customerGender,
            birthday: customerDob, // 添加生日字段
          });
          
          customerDbId = newCustomer.ID; // 保存新客户的数据库ID
          
          // 保存手机号
          if (contactPhone && newCustomer) {
            await this.saveCustomerPhone(newCustomer.ID, contactPhone);
          }
        }
      } else {
        // 跳过客户处理时，仍需要查询客户ID
        const customer = await this.customerRepository.findOne({
          where: { customerNumber: idNumber }
        });
        
        if (customer) {
          customerDbId = customer.ID;
        } else {
          this.logger.warn(`客户不存在且跳过处理: ${idNumber}，无法创建订单`);
          throw new Error(`客户不存在且跳过处理: ${idNumber}`);
        }
      }

      // 2. 保存订单信息，使用转换后的北京时间
      const orderTime = this.convertToBeijingTime(
        data.order.createDateTime || new Date().toISOString(),
      );
      await this.orderRepository.query(
        `INSERT INTO Orders (OrderID, Customer_ID, Order_Code, Order_Time, Order_Type, Check_Group_ID, Check_Group_Name, hospital_id, system_id, api_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
           Customer_ID = VALUES(Customer_ID),
           Order_Code = VALUES(Order_Code),
           Order_Time = VALUES(Order_Time),
           Order_Type = VALUES(Order_Type),
           Check_Group_ID = VALUES(Check_Group_ID),
           Check_Group_Name = VALUES(Check_Group_Name),
           hospital_id = VALUES(hospital_id),
           system_id = VALUES(system_id),
           api_id = VALUES(api_id)`,
        [
          data.order.id, 
          customerDbId, // 使用客户的数据库ID而不是身份证号
          data.order.code || '', 
          orderTime,
          data.order.orderType || null,
          data.order.checkGroupId || null,
          data.order.checkGroupName || null,
          this.hospitalConfig.hospitalId,  // 余干县人民医院ID
          this.hospitalConfig.systemId,    // 体软系统ID
          this.hospitalConfig.apiId        // API数据源ID
        ]
      );

      // 3. 获取报告URL并保存评审信息
      // 使用正确的URL获取方式 - 通过 getReportUrl 方法和 REPORT_BASE_URL 环境变量
      const fileUrl = await this.getReportUrl(data.order.code);
      const reportBaseUrl = this.configService.get<string>('REPORT_BASE_URL') || '';
      
      // 组合完整的报告URL
      let reportURL = '';
      if (fileUrl) {
        if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
          reportURL = fileUrl;
        } else {
          reportURL = `${reportBaseUrl}${fileUrl}`;
        }
        this.logger.log(`生成报告URL: ${reportURL}`);
      }
      
      await this.reviewRepository.query(
        `INSERT INTO Review (reviewId, ReportURL, hospital_id, system_id, api_id) 
         VALUES (?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
           ReportURL = VALUES(ReportURL),
           hospital_id = VALUES(hospital_id),
           system_id = VALUES(system_id),
           api_id = VALUES(api_id)`,
        [reviewId, reportURL, this.hospitalConfig.hospitalId, this.hospitalConfig.systemId, this.hospitalConfig.apiId]
      );

      // 3.1 建立Order与Review的直接关联
      await this.createOrderReviewRelation(data.order.id, reviewId);

      // 4. 处理摘要和检查项目
      let summaryCount = 0;
      let examCount = 0;

      if (data.summaries && Array.isArray(data.summaries)) {
        for (const summary of data.summaries) {
          // 保存摘要信息
          await this.summaryRepository.query(
            `INSERT INTO Summary (summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, hospital_id, system_id, api_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?) 
             ON DUPLICATE KEY UPDATE 
               diagnosisCode = VALUES(diagnosisCode),
               diagnosisName = VALUES(diagnosisName),
               summaryAdvise = VALUES(summaryAdvise),
               consultAdvise = VALUES(consultAdvise),
               hospital_id = VALUES(hospital_id),
               system_id = VALUES(system_id),
               api_id = VALUES(api_id)`,
            [
              summary.id,
              summary.diagnosisCode?.trim() || '',
              summary.diagnosisName?.trim() || '',
              summary.summaryAdvise?.trim() || '',
              summary.consultAdvise?.trim() || '',
              this.hospitalConfig.hospitalId,
              this.hospitalConfig.systemId,
              this.hospitalConfig.apiId
            ]
          );
          summaryCount++;
          
          // 创建订单和摘要的直接关联 (新表)
          await this.createOrderSummaryRelation(data.order.id, summary.id);

          // 处理检查项目 - 移除这部分代码，因为Exam和Summary_Exam表已被删除
          if (summary.exams?.items && Array.isArray(summary.exams.items)) {
            this.logger.debug(`跳过处理检查项目，相关表已删除: ${summary.exams.items.length} 项`);
            // 仅增加计数，不做实际处理
            examCount += summary.exams.items.length;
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

  /**
   * 确保所有实体都设置了正确的数据源信息
   * @param entity 需要设置的实体对象
   * @returns 设置了数据源信息的实体对象
   */
  private setEntitySource(entity: any): any {
    if (!entity) return entity;
    
    // 设置数据来源信息（但不为Customer实体设置，因为Customer表不包含这些字段）
    // 检查是否是CustomerEntity
    const isCustomerEntity = entity.constructor && entity.constructor.name === 'CustomerEntity';
    
    if (!isCustomerEntity) {
      entity.hospitalId = this.hospitalConfig.hospitalId;
      entity.systemId = this.hospitalConfig.systemId;
      entity.apiId = this.hospitalConfig.apiId;
    }
    
    return entity;
  }

  /**
   * 同步客户数据
   */
  async syncAllCustomerDataWithStats(startDate: string, endDate: string) {
    try {
      this.logger.log(`开始从余干县人民医院(ID=${this.hospitalConfig.hospitalId})体软系统同步数据，时间范围: ${startDate} 至 ${endDate}`);
      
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
            customerNumber: item.order?.customerIdentity?.idNumber,
            name: item.order?.customerName || 'Unknown',
            gender: item.order?.customerGender || 'Unknown',
            birthday: item.order?.customerDob || null, // 添加生日字段
          };
          
          // 获取手机号，但不作为客户对象的一部分
          const contactPhone = item.order?.contactPhone || '';

          this.logger.debug('同步客户数据:', {
            customerNumber: customer.customerNumber,
            name: customer.name,
            contactPhone, // 记录手机号但不包含在customer对象中
            gender: customer.gender,
            birthday: customer.birthday, // 记录生日字段
          });

          if (!customer.customerNumber) {
            this.logger.warn('跳过缺少客户ID的数据:', JSON.stringify(item, null, 2));
            continue;
          }

          // 修改：先检查客户是否已存在
          const existingCustomer = await this.customerRepository.findOne({
            where: { customerNumber: customer.customerNumber }
          });

          if (existingCustomer) {
            // 客户已存在，更新客户信息
            this.logger.log(`更新已存在的客户信息，身份证号: ${customer.customerNumber}`);
            await this.customerRepository.update(
              { customerNumber: customer.customerNumber },
              {
                name: customer.name,
                gender: customer.gender,
                birthday: customer.birthday, // 更新生日字段
              },
            );
            
            // 更新手机号
            if (contactPhone) {
              const updatedCustomer = await this.customerRepository.findOne({
                where: { customerNumber: customer.customerNumber }
              });
              if (updatedCustomer) {
                await this.saveCustomerPhone(updatedCustomer.ID, contactPhone);
              }
            }
            
            stats.newCustomers++;
          } else {
            // 客户不存在，创建新客户
            this.logger.log(`创建新客户，身份证号: ${customer.customerNumber}`);
            const newCustomer = await this.customerRepository.save(customer);
            
            // 保存手机号
            if (contactPhone && newCustomer) {
              await this.saveCustomerPhone(newCustomer.ID, contactPhone);
            }
            
            stats.newCustomers++;
          }

          // 检查订单是否已存在
          if (item.order && item.review) {
            stats.totalOrders++;

            const existingOrder = await this.orderRepository.findOne({
              where: { orderId: item.order.id }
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

      this.logger.log(`余干县人民医院(ID=${this.hospitalConfig.hospitalId})体软系统数据同步完成`);
      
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
      this.logger.error(`余干县人民医院体软系统数据同步失败: ${error.message}`);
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
        'Order_Review',
        'Order_Summary',
        'Review',
        'Summary',
        'Orders',
        'Exam',
        'Exam_Details',
        'Order_Exam',
        'Physical_Exam_Record',
        'Customer_Phone',
        'Customer'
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
          // 继续执行其他表的清除操作，不要中断流程
          this.logger.warn(`跳过 ${table} 表的清除操作，继续处理其他表...`);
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

  /**
   * 保存订单数据
   * @param orderData 
   * @returns 
   */
  private async saveOrder(orderData: any) {
    try {
      const existingOrder = await this.orderRepository.findOne({
        where: { orderId: orderData.orderId }
      });

      if (existingOrder) {
        this.logger.log(`订单已存在: ${orderData.orderId}`);
        return existingOrder;
      }

      // 设置数据来源信息（余干县人民医院体软系统）
      orderData.apiId = this.hospitalConfig.apiId;
      orderData.hospitalId = this.hospitalConfig.hospitalId;
      orderData.systemId = this.hospitalConfig.systemId;

      const newOrder = this.orderRepository.create(orderData);
      const savedOrder = await this.orderRepository.save(newOrder);
      const resultOrder = Array.isArray(savedOrder) ? savedOrder[0] : savedOrder;
      this.logger.log(`订单保存成功: ${resultOrder.orderId}`);
      return resultOrder;
    } catch (error) {
      this.logger.error(`保存订单失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 保存报告数据
   * @param reviewData 
   * @param orderEntity 
   * @returns 
   */
  private async saveReview(reviewData: any, orderEntity: OrderEntity) {
    try {
      const existingReview = await this.reviewRepository.findOne({
        where: { reviewId: reviewData.reviewId }
      });

      if (existingReview) {
        this.logger.log(`报告已存在: ${reviewData.reviewId}`);
        return existingReview;
      }

      // 设置数据来源信息（余干县人民医院体软系统）
      reviewData.hospitalId = this.hospitalConfig.hospitalId;
      reviewData.systemId = this.hospitalConfig.systemId;

      const newReview = this.reviewRepository.create(reviewData);
      const savedReview = await this.reviewRepository.save(newReview);
      const resultReview = Array.isArray(savedReview) ? savedReview[0] : savedReview;
      
      // 创建Order_Review关系记录
      const orderReview = this.orderReviewRepository.create({
        orderId: orderEntity.orderId,
        reviewId: resultReview.reviewId,
        hospitalId: this.hospitalConfig.hospitalId,
        systemId: this.hospitalConfig.systemId,
        apiId: this.hospitalConfig.apiId
      });
      await this.orderReviewRepository.save(orderReview);
      
      this.logger.log(`报告保存成功: ${resultReview.reviewId}`);
      return resultReview;
    } catch (error) {
      this.logger.error(`保存报告失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 保存总结数据
   * @param summaryData 
   * @param orderEntity 
   * @returns 
   */
  private async saveSummary(summaryData: any, orderEntity: OrderEntity) {
    try {
      const existingSummary = await this.summaryRepository.findOne({
        where: { summaryId: summaryData.summaryId }
      });

      if (existingSummary) {
        this.logger.log(`总结已存在: ${summaryData.summaryId}`);
        
        // 更新医院和系统ID
        if (existingSummary.hospitalId !== this.hospitalConfig.hospitalId || 
            existingSummary.systemId !== this.hospitalConfig.systemId) {
          existingSummary.hospitalId = this.hospitalConfig.hospitalId;
          existingSummary.systemId = this.hospitalConfig.systemId;
          await this.summaryRepository.save(existingSummary);
        }
        
        return existingSummary;
      }
      
      // 设置数据来源信息（余干县人民医院体软系统）
      summaryData.hospitalId = this.hospitalConfig.hospitalId;
      summaryData.systemId = this.hospitalConfig.systemId;

      const newSummary = this.summaryRepository.create(summaryData);
      const savedSummary = await this.summaryRepository.save(newSummary);
      const resultSummary = Array.isArray(savedSummary) ? savedSummary[0] : savedSummary;
      
      // 创建Order_Summary关系记录
      const orderSummary = this.orderSummaryRepository.create({
        orderId: orderEntity.orderId,
        summaryId: resultSummary.summaryId,
        hospitalId: this.hospitalConfig.hospitalId,
        systemId: this.hospitalConfig.systemId,
        apiId: this.hospitalConfig.apiId
      });
      await this.orderSummaryRepository.save(orderSummary);
      
      this.logger.log(`总结保存成功: ${resultSummary.summaryId}`);
      return resultSummary;
    } catch (error) {
      this.logger.error(`保存总结失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 查找或创建客户
   */
  async findOrCreateCustomer(customerData: any): Promise<CustomerEntity> {
    const { customerNumber, name, phone, gender, birthday } = customerData;
    
    try {
      // 查找现有客户
      let customer = await this.customerRepository.findOne({
        where: { customerNumber }
      });
      
      if (customer) {
        // 更新现有客户信息
        customer.name = name || customer.name;
        customer.gender = gender || customer.gender;
        customer.birthday = birthday || customer.birthday;
        
        customer = await this.customerRepository.save(customer);
        
        // 如果有手机号，保存客户手机号关联
        if (phone) {
          await this.saveCustomerPhone(customer.ID, phone);
        }
        
        return customer;
      }
      
      // 创建新客户
      const newCustomer = this.customerRepository.create({
        customerNumber,
        name,
        gender,
        birthday
      });
      
      const savedCustomer = await this.customerRepository.save(newCustomer);
      
      // 如果有手机号，保存客户手机号关联
      if (phone) {
        await this.saveCustomerPhone(savedCustomer.ID, phone);
      }
      
      return savedCustomer;
    } catch (error) {
      this.logger.error(`保存客户数据失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 查找或创建订单
   */
  async findOrCreateOrder(orderData: any): Promise<OrderEntity> {
    try {
      const { orderId } = orderData;
      
      // 查找现有订单
      let order = await this.orderRepository.findOne({
        where: { orderId }
      });
      
      if (order) {
        this.logger.log(`订单已存在: ${orderId}`);
        
        // 更新医院和系统ID
        if (order.hospitalId !== this.hospitalConfig.hospitalId || 
            order.systemId !== this.hospitalConfig.systemId) {
          order.hospitalId = this.hospitalConfig.hospitalId;
          order.systemId = this.hospitalConfig.systemId;
          order.apiId = this.hospitalConfig.apiId;
          await this.orderRepository.save(order);
        }
        
        return order;
      }
      
      // 设置数据来源信息
      orderData.apiId = this.hospitalConfig.apiId;
      orderData.hospitalId = this.hospitalConfig.hospitalId;
      orderData.systemId = this.hospitalConfig.systemId;
      
      // 创建新订单
      const newOrder = this.orderRepository.create(orderData);
      const savedOrder = await this.orderRepository.save(newOrder);
      const resultOrder = Array.isArray(savedOrder) ? savedOrder[0] : savedOrder;
      
      this.logger.log(`订单创建成功: ${resultOrder.orderId}`);
      return resultOrder;
    } catch (error) {
      this.logger.error(`订单保存失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 查找或创建报告
   */
  async findOrCreateReview(reviewData: any, orderEntity: OrderEntity): Promise<ReviewEntity> {
    try {
      const { reviewId } = reviewData;
      
      // 查找现有报告
      let review = await this.reviewRepository.findOne({
        where: { reviewId }
      });
      
      if (review) {
        this.logger.log(`报告已存在: ${reviewId}`);
        
        // 更新医院和系统ID
        if (review.hospitalId !== this.hospitalConfig.hospitalId || 
            review.systemId !== this.hospitalConfig.systemId) {
          review.hospitalId = this.hospitalConfig.hospitalId;
          review.systemId = this.hospitalConfig.systemId;
          await this.reviewRepository.save(review);
        }
        
        return review;
      }
      
      // 设置数据来源信息
      reviewData.hospitalId = this.hospitalConfig.hospitalId;
      reviewData.systemId = this.hospitalConfig.systemId;
      
      // 创建新报告
      const newReview = this.reviewRepository.create(reviewData);
      const savedReview = await this.reviewRepository.save(newReview);
      const resultReview = Array.isArray(savedReview) ? savedReview[0] : savedReview;
      
      // 创建Order_Review关联
      await this.createOrderReviewRelation(orderEntity.orderId, resultReview.reviewId);
      
      this.logger.log(`报告创建成功: ${resultReview.reviewId}`);
      return resultReview;
    } catch (error) {
      this.logger.error(`报告保存失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 查找或创建总结
   */
  async findOrCreateSummary(summaryData: any, orderEntity: OrderEntity): Promise<SummaryEntity> {
    try {
      const { summaryId } = summaryData;
      
      // 查找现有总结
      let summary = await this.summaryRepository.findOne({
        where: { summaryId }
      });
      
      if (summary) {
        this.logger.log(`总结已存在: ${summaryId}`);
        
        // 更新医院和系统ID
        if (summary.hospitalId !== this.hospitalConfig.hospitalId || 
            summary.systemId !== this.hospitalConfig.systemId) {
          summary.hospitalId = this.hospitalConfig.hospitalId;
          summary.systemId = this.hospitalConfig.systemId;
          await this.summaryRepository.save(summary);
        }
        
        return summary;
      }
      
      // 设置数据来源信息
      summaryData.hospitalId = this.hospitalConfig.hospitalId;
      summaryData.systemId = this.hospitalConfig.systemId;
      
      // 创建新总结
      const newSummary = this.summaryRepository.create(summaryData);
      const savedSummary = await this.summaryRepository.save(newSummary);
      const resultSummary = Array.isArray(savedSummary) ? savedSummary[0] : savedSummary;
      
      // 创建Order_Summary关联
      await this.createOrderSummaryRelation(orderEntity.orderId, resultSummary.summaryId);
      
      this.logger.log(`总结创建成功: ${resultSummary.summaryId}`);
      return resultSummary;
    } catch (error) {
      this.logger.error(`总结保存失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 创建Order_Review关联
   */
  private async createOrderReviewRelation(orderId: string, reviewId: string): Promise<void> {
    try {
      // 首先查询Orders表获取内部ID
      const orderResult = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderResult || orderResult.length === 0) {
        this.logger.warn(`找不到订单内部ID，外部OrderID: ${orderId}`);
        return;
      }
      
      // 查询Review表获取内部ID
      const reviewResult = await this.connection.query(
        `SELECT ID FROM Review WHERE reviewId = ? LIMIT 1`,
        [reviewId]
      );
      
      if (!reviewResult || reviewResult.length === 0) {
        this.logger.warn(`找不到报告内部ID，外部ReviewId: ${reviewId}`);
        return;
      }
      
      const orderInternalId = orderResult[0].ID;
      const reviewInternalId = reviewResult[0].ID;
      
      // 检查关联是否已存在
      const existingRelation = await this.orderReviewRepository.query(
        `SELECT * FROM Order_Review WHERE OrderID = ? AND ReviewID = ? LIMIT 1`,
        [orderInternalId, reviewInternalId]
      );
      
      if (existingRelation && existingRelation.length > 0) {
        // 更新医院和系统ID
        if (existingRelation[0].hospitalId !== this.hospitalConfig.hospitalId || 
            existingRelation[0].systemId !== this.hospitalConfig.systemId) {
          await this.orderReviewRepository.query(
            `UPDATE Order_Review SET 
             hospitalId = ?, 
             systemId = ?, 
             apiId = ? 
             WHERE ID = ?`,
            [
              this.hospitalConfig.hospitalId,
              this.hospitalConfig.systemId,
              this.hospitalConfig.apiId,
              existingRelation[0].ID
            ]
          );
        }
        return;
      }
      
      // 创建新关联 - 使用内部ID(int)
      await this.orderReviewRepository.query(
        `INSERT INTO Order_Review (OrderID, ReviewID, hospital_id, system_id, api_id) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderInternalId,
          reviewInternalId,
          this.hospitalConfig.hospitalId,
          this.hospitalConfig.systemId,
          this.hospitalConfig.apiId
        ]
      );
      
      this.logger.log(`创建Order_Review关联成功: ${orderInternalId} -> ${reviewInternalId}`);
    } catch (error) {
      this.logger.error(`创建Order_Review关联失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 创建Order_Summary关联
   */
  private async createOrderSummaryRelation(orderId: string, summaryId: string): Promise<void> {
    try {
      // 首先查询Orders表获取内部ID - 使用正确的查询字段OrderID
      const orderResult = await this.connection.query(
        `SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1`,
        [orderId]
      );
      
      if (!orderResult || orderResult.length === 0) {
        this.logger.warn(`找不到订单内部ID，外部OrderID: ${orderId}`);
        return;
      }
      
      // 查询Summary表获取内部ID - 使用正确的查询字段summaryID
      const summaryResult = await this.connection.query(
        `SELECT ID FROM Summary WHERE summaryID = ? LIMIT 1`,
        [summaryId]
      );
      
      if (!summaryResult || summaryResult.length === 0) {
        this.logger.warn(`找不到总结内部ID，外部SummaryId: ${summaryId}`);
        return;
      }
      
      const orderInternalId = orderResult[0].ID;
      const summaryInternalId = summaryResult[0].ID;
      
      this.logger.log(`获取到内部ID映射: 订单 ${orderId} -> ${orderInternalId}, 总结 ${summaryId} -> ${summaryInternalId}`);
      
      // 检查关联是否已存在
      const existingRelation = await this.orderSummaryRepository.query(
        `SELECT * FROM Order_Summary WHERE OrderID = ? AND SummaryID = ? LIMIT 1`,
        [orderInternalId, summaryInternalId]
      );
      
      if (existingRelation && existingRelation.length > 0) {
        this.logger.log(`订单-总结关联已存在: ${orderInternalId} -> ${summaryInternalId}`);
        // 更新医院和系统ID
        if (existingRelation[0].hospital_id !== this.hospitalConfig.hospitalId || 
            existingRelation[0].system_id !== this.hospitalConfig.systemId) {
          await this.orderSummaryRepository.query(
            `UPDATE Order_Summary SET 
             hospital_id = ?, 
             system_id = ?, 
             api_id = ? 
             WHERE ID = ?`,
            [
              this.hospitalConfig.hospitalId,
              this.hospitalConfig.systemId,
              this.hospitalConfig.apiId,
              existingRelation[0].ID
            ]
          );
          this.logger.log(`更新订单-总结关联的医院信息: ${existingRelation[0].ID}`);
        }
        return;
      }
      
      // 创建新关联 - 使用内部ID(int)
      await this.orderSummaryRepository.query(
        `INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderInternalId,
          summaryInternalId,
          this.hospitalConfig.hospitalId,
          this.hospitalConfig.systemId,
          this.hospitalConfig.apiId
        ]
      );
      
      this.logger.log(`创建Order_Summary关联成功: ${orderInternalId} -> ${summaryInternalId}`);
    } catch (error) {
      this.logger.error(`创建Order_Summary关联失败: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * 同步客户数据
   */
  async syncCustomerData(startDate: string, endDate: string): Promise<any> {
    this.logger.log(`开始同步余干县人民医院(ID=${this.hospitalConfig.hospitalId})体检数据，时间范围: ${startDate} 至 ${endDate}`);
    
    try {
      // 现有同步逻辑...
      // 在保存数据时使用上面新增的方法，确保所有数据都关联到正确的医院和系统
      
      this.logger.log(`余干县人民医院(ID=${this.hospitalConfig.hospitalId})体检数据同步完成`);
    } catch (error) {
      this.logger.error(`余干县人民医院体检数据同步失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 保存或更新客户手机号
   * @param customerId 客户ID
   * @param phone 手机号
   */
  private async saveCustomerPhone(customerId: number, phone: string): Promise<void> {
    if (!phone) return;
    
    try {
      // 直接使用SQL查询检查是否已存在该手机号
      const existingPhones = await this.connection.query(
        `SELECT * FROM Customer_Phone WHERE Customer_ID = ? AND Phone = ?`,
        [customerId, phone]
      );
      
      if (existingPhones.length === 0) {
        // 直接使用SQL插入新记录
        await this.connection.query(
          `INSERT INTO Customer_Phone (Customer_ID, Phone) VALUES (?, ?)`,
          [customerId, phone]
        );
        this.logger.log(`添加客户手机号成功: ${customerId} -> ${phone}`);
      }
    } catch (error) {
      this.logger.error(`保存客户手机号失败: ${error.message}`);
    }
  }

  /**
   * 使用事务同步客户详情数据
   * @param reviewId 报告ID
   */
  async syncCustomerDetailWithTransaction(reviewId: string): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 获取客户详情数据
      const customerDetail = await this.getCustomerDetail(reviewId);
      
      if (!customerDetail) {
        throw new Error(`未找到reviewId为${reviewId}的客户详情`);
      }
      
      // 1. 保存客户基本信息
      const customerData = {
        customerNumber: customerDetail.customer?.idNumber,
        name: customerDetail.customer?.name,
        gender: customerDetail.customer?.gender,
        birthday: customerDetail.customer?.birthday ? new Date(customerDetail.customer.birthday) : null,
        phone: customerDetail.customer?.phone
      };
      
      // 使用queryRunner.manager来执行事务内的操作
      let customer = await queryRunner.manager.findOne(CustomerEntity, {
        where: { customerNumber: customerData.customerNumber }
      });
      
      if (customer) {
        // 更新现有客户信息
        customer.name = customerData.name || customer.name;
        customer.gender = customerData.gender || customer.gender;
        customer.birthday = customerData.birthday || customer.birthday;
        customer = await queryRunner.manager.save(CustomerEntity, customer);
      } else {
        // 创建新客户
        const newCustomer = queryRunner.manager.create(CustomerEntity, customerData);
        customer = await queryRunner.manager.save(CustomerEntity, newCustomer);
      }
      
      // 2. 保存客户电话
      if (customerData.phone) {
        // 检查手机号是否存在
        let phoneEntity = await queryRunner.manager.findOne(CustomerPhoneEntity, {
          where: { phone: customerData.phone }
        });
        
        if (!phoneEntity) {
          // 创建新的手机号
          const newPhone = queryRunner.manager.create(CustomerPhoneEntity, {
            phone: customerData.phone,
            customerId: customer.ID
          });
          await queryRunner.manager.save(CustomerPhoneEntity, newPhone);
        } else {
          // 检查客户与手机号的关联是否存在
          const association = await queryRunner.manager.findOne(CustomerPhoneEntity, {
            where: { customerId: customer.ID, phone: customerData.phone }
          });
          
          if (!association) {
            // 创建新的关联
            const newAssociation = queryRunner.manager.create(CustomerPhoneEntity, {
              customerId: customer.ID,
              phone: customerData.phone
            });
            await queryRunner.manager.save(CustomerPhoneEntity, newAssociation);
          }
        }
      }
      
      // 3. 保存订单信息
      const orderData = {
        orderId: customerDetail.order?.orderCode, // 外部订单ID
        orderCode: customerDetail.order?.orderCode,
        orderTime: customerDetail.order?.orderTime ? new Date(customerDetail.order.orderTime) : new Date(),
        orderType: customerDetail.order?.orderType,
        checkGroupId: customerDetail.order?.checkGroupId,
        checkGroupName: customerDetail.order?.checkGroupName,
        customerId: customer.ID,
        hospitalId: this.hospitalConfig.hospitalId,
        systemId: this.hospitalConfig.systemId,
        apiId: this.hospitalConfig.apiId
      };
      
      let order = await queryRunner.manager.findOne(OrderEntity, {
        where: { orderId: orderData.orderId }
      });
      
      if (!order) {
        const newOrder = queryRunner.manager.create(OrderEntity, orderData);
        order = await queryRunner.manager.save(OrderEntity, newOrder);
      }
      
      // 4. 处理报告信息
      if (customerDetail.review) {
        const reviewData = {
          reviewId: customerDetail.review.id, // 外部报告ID
          reportName: customerDetail.review.reportName,
          reportURL: customerDetail.review.reportURL,
          status: customerDetail.review.status,
          version: customerDetail.review.version,
          generateDateTime: customerDetail.review.generateDateTime ? new Date(customerDetail.review.generateDateTime) : new Date(),
          hospitalId: this.hospitalConfig.hospitalId,
          systemId: this.hospitalConfig.systemId,
          apiId: this.hospitalConfig.apiId
        };
        
        let review = await queryRunner.manager.findOne(ReviewEntity, {
          where: { reviewId: reviewData.reviewId }
        });
        
        if (!review) {
          const newReview = queryRunner.manager.create(ReviewEntity, reviewData);
          review = await queryRunner.manager.save(ReviewEntity, newReview);
        }
        
        // 创建订单与报告的关联 - 使用SQL语句直接查询和插入
        const orderReviewExists = await queryRunner.query(
          `SELECT * FROM Order_Review WHERE OrderID = ? AND ReviewID = ?`,
          [order.ID, review.ID]
        );
        
        if (!orderReviewExists || orderReviewExists.length === 0) {
          await queryRunner.query(
            `INSERT INTO Order_Review (OrderID, ReviewID, hospital_id, system_id, api_id) VALUES (?, ?, ?, ?, ?)`,
            [
              order.ID,
              review.ID,
              this.hospitalConfig.hospitalId,
              this.hospitalConfig.systemId,
              this.hospitalConfig.apiId
            ]
          );
          this.logger.log(`创建Order_Review关联成功: ${order.ID} -> ${review.ID}`);
        }
      }
      
      // 5. 处理总检小结
      if (customerDetail.summaries && customerDetail.summaries.length > 0) {
        for (const summaryItem of customerDetail.summaries) {
          const summaryData = {
            summaryId: summaryItem.id, // 外部总结ID
            diagnosisCode: summaryItem.diagnosisCode,
            diagnosisName: summaryItem.diagnosisName,
            summaryAdvise: summaryItem.summaryAdvise,
            consultAdvise: summaryItem.consultAdvise,
            hospitalId: this.hospitalConfig.hospitalId,
            systemId: this.hospitalConfig.systemId,
            apiId: this.hospitalConfig.apiId,
            create_time: new Date()
          };
          
          let summary = await queryRunner.manager.findOne(SummaryEntity, {
            where: { summaryId: summaryData.summaryId }
          });
          
          if (!summary) {
            const newSummary = queryRunner.manager.create(SummaryEntity, summaryData);
            summary = await queryRunner.manager.save(SummaryEntity, newSummary);
          }
          
          // 创建订单与总结的关联 - 使用SQL语句直接查询和插入
          const orderSummaryExists = await queryRunner.query(
            `SELECT * FROM Order_Summary WHERE OrderID = ? AND SummaryID = ?`,
            [order.ID, summary.ID]
          );
          
          if (!orderSummaryExists || orderSummaryExists.length === 0) {
            await queryRunner.query(
              `INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id) VALUES (?, ?, ?, ?, ?)`,
              [
                order.ID,
                summary.ID,
                this.hospitalConfig.hospitalId,
                this.hospitalConfig.systemId,
                this.hospitalConfig.apiId
              ]
            );
            this.logger.log(`创建Order_Summary关联成功: ${order.ID} -> ${summary.ID}`);
          }
        }
      }
      
      // 6. 处理体检记录（如果有的话）
      if (customerDetail.physicalExam) {
        // 实现相应的保存逻辑
      }
      
      // 提交事务
      await queryRunner.commitTransaction();
      this.logger.log(`客户详情同步成功，ReviewID: ${reviewId}`);
    } catch (error) {
      // 回滚事务
      await queryRunner.rollbackTransaction();
      this.logger.error(`同步客户详情失败: ${error.message}`, error.stack);
      throw error;
    } finally {
      // 释放连接
      await queryRunner.release();
    }
  }

  /**
   * 批量同步客户数据
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @param batchSize 每批处理的数量
   */
  async batchSyncCustomerData(startDate: string, endDate: string, batchSize: number = 10): Promise<void> {
    this.logger.log(`开始批量同步数据，时间范围: ${startDate} 至 ${endDate}, 批次大小: ${batchSize}`);
    
    try {
      // 1. 获取客户列表
      const response = await this.getCustomerList(startDate, endDate);
      const items = response?.items || [];
      
      if (items.length === 0) {
        this.logger.log('未找到需要同步的数据');
        return;
      }
      
      this.logger.log(`找到 ${items.length} 条数据需要同步`);
      
      // 2. 按批次处理
      const totalBatches = Math.ceil(items.length / batchSize);
      
      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const start = batchIndex * batchSize;
        const end = Math.min(start + batchSize, items.length);
        const batchItems = items.slice(start, end);
        
        this.logger.log(`处理批次 ${batchIndex + 1}/${totalBatches}, 数据量: ${batchItems.length}`);
        
        // 3. 并行处理每个批次内的数据
        const promises = batchItems.map(item => {
          const reviewId = item.review?.id;
          if (!reviewId) {
            this.logger.warn(`批次 ${batchIndex + 1} 中的一项数据缺少reviewId`);
            return Promise.resolve();
          }
          
          return this.syncCustomerDetailWithTransaction(reviewId)
            .catch(error => {
              this.logger.error(`同步数据失败, reviewId=${reviewId}: ${error.message}`);
              // 记录错误但继续处理其他数据
              return Promise.resolve();
            });
        });
        
        // 等待当前批次所有任务完成
        await Promise.all(promises);
        
        this.logger.log(`批次 ${batchIndex + 1}/${totalBatches} 处理完成`);
        
        // 添加延迟以避免过度请求API
        if (batchIndex < totalBatches - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      this.logger.log(`批量同步数据完成，共处理 ${items.length} 条数据`);
    } catch (error) {
      this.logger.error(`批量同步数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }
  
  /**
   * 重试同步失败的数据
   * @param reviewIds 需要重试的reviewId数组
   */
  async retrySyncFailedData(reviewIds: string[]): Promise<void> {
    this.logger.log(`开始重试同步失败的数据，共 ${reviewIds.length} 条`);
    
    for (const reviewId of reviewIds) {
      try {
        await this.syncCustomerDetailWithTransaction(reviewId);
        this.logger.log(`重试同步成功: ${reviewId}`);
      } catch (error) {
        this.logger.error(`重试同步失败: ${reviewId}, 错误: ${error.message}`);
      }
      
      // 添加延迟以避免过度请求API
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    this.logger.log('重试同步完成');
  }

  /**
   * 获取没有详情数据的检查项目
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId API ID
   * @param limit 限制返回数量
   * @returns 检查项目列表
   */
  async getExamsWithoutDetails(
    hospitalId: number,
    systemId: number,
    apiId: number,
    limit: number = 1000
  ): Promise<any[]> {
    try {
      const exams = await this.orderRepository.query(
        `SELECT e.ID, e.Exam_ID, e.Order_ID 
         FROM Exam e 
         WHERE e.hospital_id = ? AND e.system_id = ? AND e.api_id = ?
         AND NOT EXISTS (
           SELECT 1 FROM Exam_Details ed 
           WHERE ed.Exam_Main_ID = e.ID
         )
         LIMIT ?`,
        [hospitalId, systemId, apiId, limit]
      );
      
      this.logger.log(`找到 ${exams.length} 条没有详情数据的检查项目记录，医院ID: ${hospitalId}`);
      return exams;
    } catch (error) {
      this.logger.error(`获取没有详情数据的检查项目失败: ${error.message}`);
      return [];
    }
  }

  /**
   * 统计没有详情数据的检查项目数量
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId API ID
   * @returns 检查项目数量
   */
  async countExamsWithoutDetails(
    hospitalId: number,
    systemId: number,
    apiId: number
  ): Promise<number> {
    try {
      const result = await this.orderRepository.query(
        `SELECT COUNT(*) as count
         FROM Exam e 
         WHERE e.hospital_id = ? AND e.system_id = ? AND e.api_id = ?
         AND NOT EXISTS (
           SELECT 1 FROM Exam_Details ed 
           WHERE ed.Exam_Main_ID = e.ID
         )`,
        [hospitalId, systemId, apiId]
      );
      
      const count = result[0].count || 0;
      this.logger.log(`找到 ${count} 条没有详情数据的检查项目记录，医院ID: ${hospitalId}`);
      return count;
    } catch (error) {
      this.logger.error(`统计没有详情数据的检查项目数量失败: ${error.message}`);
      return 0;
    }
  }

  /**
   * 获取没有身高体重血压数据的订单列表
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId API ID
   * @param limit 限制返回数量
   * @returns 订单列表
   */
  async getOrdersWithoutPhysicalExam(
    hospitalId: number,
    systemId: number,
    apiId: number,
    limit: number = 100
  ): Promise<any[]> {
    try {
      const orders = await this.orderRepository.query(
        `SELECT o.* 
         FROM Orders o 
         WHERE o.hospital_id = ? AND o.system_id = ? AND o.api_id = ?
         AND NOT EXISTS (
           SELECT 1 FROM Physical_Exam_Record per 
           WHERE per.Order_ID = o.ID
         )
         ORDER BY o.Order_Time DESC
         LIMIT ?`,
        [hospitalId, systemId, apiId, limit]
      );
      
      this.logger.log(`找到 ${orders.length} 条没有身高体重血压数据的订单记录，医院ID: ${hospitalId}`);
      return orders;
    } catch (error) {
      this.logger.error(`获取没有身高体重血压数据的订单失败: ${error.message}`);
      return [];
    }
  }
}
