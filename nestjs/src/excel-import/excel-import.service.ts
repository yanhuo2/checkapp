import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { v4 as uuidv4 } from 'uuid';
import { CustomerEntity } from '../data-sync/entities/customer.entity';
import { OrderEntity } from '../data-sync/entities/order.entity';
import { ReviewEntity } from '../data-sync/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { ExamEntity } from '../data-sync/entities/exam.entity';
import { SummaryExamEntity } from '../data-sync/entities/summary-exam.entity';
import { ReviewSummaryEntity } from '../data-sync/entities/review-summary.entity';
import { DataSourceService } from '../data-source/data-source.service';

// 导入ExcelJS
let ExcelJS;
try {
  ExcelJS = require('exceljs');
} catch (e) {
  console.error('请安装exceljs: npm install exceljs');
}

@Injectable()
export class ExcelImportService {
  private readonly logger = new Logger(ExcelImportService.name);

  constructor(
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
    private readonly dataSourceService: DataSourceService,
  ) {}

  /**
   * 生成Excel导入模板
   */
  async generateExcelTemplate(): Promise<string> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('客户数据');

    // 设置列宽
    worksheet.columns = [
      { header: '身份证号*', key: 'customer_id', width: 20 },
      { header: '姓名*', key: 'name', width: 15 },
      { header: '电话*', key: 'phone', width: 15 },
      { header: '性别*', key: 'gender', width: 10 },
      { header: '出生日期', key: 'birthday', width: 15 },
      { header: '订单号', key: 'order_code', width: 20 },
      { header: '订单时间', key: 'order_time', width: 20 },
      { header: '订单类型', key: 'order_type', width: 15 },
      { header: '团检组ID', key: 'check_group_id', width: 20 },
      { header: '团检组名称', key: 'check_group_name', width: 20 },
      { header: '体检日期', key: 'exam_date', width: 15 },
      { header: '身高(cm)', key: 'height', width: 15 },
      { header: '体重(kg)', key: 'weight', width: 15 },
      { header: '腰围(cm)', key: 'waist', width: 15 },
      { header: '臀围(cm)', key: 'hip', width: 15 },
      { header: '收缩压(mmHg)', key: 'systolic_pressure', width: 15 },
      { header: '舒张压(mmHg)', key: 'diastolic_pressure', width: 15 },
      { header: '诊断代码', key: 'diagnosis_code', width: 15 },
      { header: '诊断名称', key: 'diagnosis_name', width: 20 },
      { header: '总结建议', key: 'summary_advise', width: 30 },
      { header: '咨询建议', key: 'consult_advise', width: 30 },
    ];

    // 设置必填字段为红色
    const requiredColumns = ['A', 'B', 'C', 'D'];
    requiredColumns.forEach((col) => {
      const cell = worksheet.getCell(`${col}1`);
      cell.font = { color: { argb: 'FFFF0000' } };
    });

    // 添加示例数据行
    worksheet.addRow({
      customer_id: '110101199001011234',
      name: '张三',
      phone: '13800138000',
      gender: '男',
      birthday: new Date('1990-01-01'),
      order_code: '',
      order_time: '',
      order_type: '个检',
      check_group_id: '',
      check_group_name: '',
      exam_date: '',
      height: 175,
      weight: 70,
      waist: 80,
      hip: 90,
      systolic_pressure: 120,
      diastolic_pressure: 80,
      diagnosis_code: 'A01',
      diagnosis_name: '高血压',
      summary_advise: '建议定期监测血压，保持健康生活方式',
      consult_advise: '建议低盐饮食，适量运动，避免熬夜',
    });

    // 保存到临时文件
    const tempFilePath = path.join(
      os.tmpdir(),
      `excel-template-${uuidv4()}.xlsx`,
    );
    await workbook.xlsx.writeFile(tempFilePath);

    return tempFilePath;
  }

  /**
   * 验证Excel数据格式
   * @returns {Object} 包含验证结果和错误信息
   */
  private validateExcelData(data: any[]): {
    isValid: boolean;
    errors: string[];
    duplicateOrders: any[];
    invalidHMPrefixOrders: any[];
  } {
    const errors: string[] = [];
    const duplicateOrders: any[] = [];
    const invalidHMPrefixOrders: any[] = [];
    const orderMap = new Map();

    // 遍历每一行数据进行验证
    data.forEach((row, index) => {
      const rowNum = index + 2; // Excel行号从2开始（1是表头）

      // 检查订单号重复
      if (row.order_code) {
        if (orderMap.has(row.order_code)) {
          const existingRow = orderMap.get(row.order_code);
          duplicateOrders.push({
            existing: existingRow,
            new: row,
            type: 'duplicate_order',
            message: `订单号 ${row.order_code} 在文件中重复`,
          });
        } else {
          orderMap.set(row.order_code, row);
        }

        // 检查订单号是否以HM开头（HM前缀是系统保留的）
        if (row.order_code.toString().startsWith('HM')) {
          invalidHMPrefixOrders.push({
            row: row,
            rowNum: rowNum,
            order_code: row.order_code,
            message: `第${rowNum}行：订单号 ${row.order_code} 不能以"HM"开头，因为"HM"前缀是系统保留的`,
          });
          errors.push(
            `第${rowNum}行：订单号不能以"HM"开头，因为"HM"前缀是系统保留的`,
          );
        }
      }

      // 验证性别
      if (row.gender && !['男', '女'].includes(row.gender)) {
        errors.push(`第${rowNum}行：性别必须为"男"或"女"`);
      }

      // 验证日期格式
      const dateFields = {
        birthday: '出生日期',
        order_time: '订单时间',
        exam_date: '体检日期',
      };

      Object.entries(dateFields).forEach(([field, fieldName]) => {
        if (row[field]) {
          const date = new Date(row[field]);
          if (isNaN(date.getTime())) {
            errors.push(`第${rowNum}行：${fieldName}格式不正确`);
          }
        }
      });

      // 验证数值字段范围
      const numericFields = {
        height: { name: '身高', min: 50, max: 250 },
        weight: { name: '体重', min: 0, max: 400 },
        waist: { name: '腰围', min: 40, max: 200 },
        hip: { name: '臀围', min: 40, max: 200 },
        systolic_pressure: { name: '收缩压', min: 60, max: 250 },
        diastolic_pressure: { name: '舒张压', min: 30, max: 150 },
      };

      Object.entries(numericFields).forEach(([field, config]) => {
        if (
          row[field] !== null &&
          row[field] !== undefined &&
          row[field] !== ''
        ) {
          const value = parseFloat(row[field]);
          if (isNaN(value)) {
            errors.push(`第${rowNum}行：${config.name}必须为数字`);
          } else if (value < config.min || value > config.max) {
            errors.push(
              `第${rowNum}行：${config.name}超出合理范围(${config.min}-${config.max})`,
            );
          }
        }
      });

      // 验证必填字段
      const requiredFields = {
        customer_id: '身份证号',
        name: '姓名',
        phone: '电话',
        gender: '性别',
      };

      Object.entries(requiredFields).forEach(([field, fieldName]) => {
        if (!row[field]) {
          errors.push(`第${rowNum}行：${fieldName}为必填项`);
        }
      });

      // 验证手机号格式
      if (row.phone && !this.validatePhoneNumber(row.phone)) {
        errors.push(`第${rowNum}行：手机号必须为11位数字`);
      }

      // 验证身份证号格式
      if (row.customer_id && !/^\d{17}[\dXx]$/.test(row.customer_id)) {
        errors.push(`第${rowNum}行：身份证号格式不正确`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      duplicateOrders,
      invalidHMPrefixOrders,
    };
  }

  private validatePhoneNumber(phone: string): boolean {
    if (!phone) return false;
    // 只验证11位数字
    return /^\d{11}$/.test(phone);
  }

  /**
   * 解析上传的Excel文件
   */
  async parseExcelFile(filePath: string): Promise<any> {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);

      const worksheet = workbook.getWorksheet(1);
      if (!worksheet) {
        this.logger.error('Excel文件中没有找到工作表');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到工作表',
          data: {
            validationErrors: ['Excel文件格式错误：没有找到工作表'],
          },
        };
      }

      const data = [];

      // 中文表头到英文字段的映射
      const headerMapping = {
        身份证号: 'customer_id',
        姓名: 'name',
        电话: 'phone',
        性别: 'gender',
        出生日期: 'birthday',
        订单号: 'order_code',
        订单时间: 'order_time',
        订单类型: 'order_type',
        团检组ID: 'check_group_id',
        团检组名称: 'check_group_name',
        体检日期: 'exam_date',
        '身高(cm)': 'height',
        '体重(kg)': 'weight',
        '腰围(cm)': 'waist',
        '臀围(cm)': 'hip',
        '收缩压(mmHg)': 'systolic_pressure',
        '舒张压(mmHg)': 'diastolic_pressure',
        诊断代码: 'diagnosis_code',
        诊断名称: 'diagnosis_name',
        总结建议: 'summary_advise',
        咨询建议: 'consult_advise',
      };

      // 获取表头
      const headers = [];
      worksheet.getRow(1).eachCell((cell, colNumber) => {
        // 移除表头中的星号
        const headerText = cell.value.toString().replace('*', '');
        // 使用映射转换为英文字段名，如果没有映射则保持原样
        headers[colNumber - 1] = headerMapping[headerText] || headerText;
      });

      this.logger.debug('表头:', headers);

      if (headers.length === 0) {
        this.logger.error('Excel文件中没有找到有效的表头');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到有效的表头',
          data: {
            validationErrors: ['Excel文件格式错误：没有找到有效的表头'],
          },
        };
      }

      // 读取数据行
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          // 跳过表头
          const rowData = {};
          row.eachCell((cell, colNumber) => {
            const header = headers[colNumber - 1];
            let value = cell.value;

            // 处理日期类型
            if (value && value.toISOString) {
              // 对于订单时间，保留完整的日期时间信息
              if (header === 'order_time') {
                value = value.toISOString(); // 保留完整的ISO格式日期时间
              } else {
                // 其他日期字段依然只保留日期部分
                value = value.toISOString().split('T')[0]; // 转换为 YYYY-MM-DD 格式
              }
            }

            rowData[header] = value;
          });
          data.push(rowData);
        }
      });

      this.logger.debug('解析到的数据条数:', data.length);

      // 删除临时文件
      fs.unlinkSync(filePath);

      if (data.length === 0) {
        this.logger.error('Excel文件中没有找到有效的数据行');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到有效的数据',
          data: {
            validationErrors: ['Excel文件中没有找到有效的数据行'],
          },
        };
      }

      // 验证数据格式
      const validationResult = this.validateExcelData(data);

      // 检查是否有以HM开头的订单号
      if (
        validationResult.invalidHMPrefixOrders &&
        validationResult.invalidHMPrefixOrders.length > 0
      ) {
        this.logger.warn(
          '发现以HM开头的订单号，拒绝导入:',
          validationResult.invalidHMPrefixOrders,
        );
        return {
          code: 400,
          message: '数据中包含以"HM"开头的订单号，这是系统保留前缀',
          data: {
            validationErrors: validationResult.errors,
            invalidHMPrefixOrders: validationResult.invalidHMPrefixOrders,
          },
        };
      }

      // 如果有重复订单号，仍然返回成功但包含冲突信息
      if (validationResult.duplicateOrders.length > 0) {
        return {
          code: 200,
          message: '成功解析Excel文件，但存在重复订单号',
          data: {
            total: data.length,
            preview: data,
            validationErrors: [],
            conflicts: validationResult.duplicateOrders,
          },
        };
      }

      // 如果有其他验证错误
      if (!validationResult.isValid) {
        return {
          code: 400,
          message: '数据格式验证失败',
          data: {
            validationErrors: validationResult.errors,
          },
        };
      }

      const response = {
        code: 200,
        message: '成功解析Excel文件',
        data: {
          total: data.length,
          preview: data,
          validationErrors: [],
          conflicts: [],
        },
      };

      this.logger.debug('返回的响应:', response);
      return response;
    } catch (error) {
      this.logger.error('解析Excel文件失败', error);
      return {
        code: 500,
        message: '解析Excel文件失败: ' + error.message,
        data: {
          validationErrors: [error.message],
        },
      };
    }
  }

  /**
   * 导入Excel数据到数据库
   * @param data 要导入的数据
   * @param overwriteExisting 是否覆盖已存在的订单数据
   */
  async importExcelData(
    data: any[],
    overwriteExisting: boolean = false,
  ): Promise<any> {
    const result = {
      success: 0,
      failed: 0,
      conflicts: [],
      errors: [],
    };

    this.logger.debug('开始导入数据，总条数:', data.length);
    this.logger.debug('是否覆盖已存在订单:', overwriteExisting);

    // 检查必填字段
    const requiredFields = ['customer_id', 'name', 'phone', 'gender'];

    // 获取所有身份证号，用于检查冲突
    const customerIds = data.map((item) => item.customer_id);
    this.logger.debug('获取到的身份证号:', customerIds);

    try {
      // 获取已存在的客户信息
      const existingCustomers = await this.customerRepository.find({
        where: { customer_id: In(customerIds) },
      });

      this.logger.debug('查询到的已存在客户数:', existingCustomers.length);

      const existingCustomerMap = new Map();
      existingCustomers.forEach((customer) => {
        existingCustomerMap.set(customer.customer_id, customer);
      });

      // 检查订单号重复 (文件内部重复)
      const orderMap = new Map();
      data.forEach((item) => {
        if (orderMap.has(item.order_code)) {
          result.conflicts.push({
            existing: orderMap.get(item.order_code),
            new: item,
            type: 'duplicate_order',
            message: `订单号 ${item.order_code} 在文件中重复`,
          });
        } else if (item.order_code) {
          // 只将有订单号的数据加入检查
          orderMap.set(item.order_code, item);
        }
      });

      // 如果有重复订单号，直接返回
      if (result.conflicts.length > 0) {
        this.logger.warn('发现重复订单号，中止导入:', result.conflicts);
        return {
          success: 0,
          failed: 0,
          conflicts: result.conflicts,
          errors: [
            {
              error: '文件中存在重复订单号，请修复后重新上传',
            },
          ],
          code: 400,
          message: '文件中存在重复订单号，请修复后重新上传',
        };
      }

      // 如果不覆盖已存在订单，先检查数据库中的冲突情况
      if (!overwriteExisting) {
        // 获取所有上传数据中的订单号（不包括未填订单号的数据）
        const orderCodes = data
          .filter((item) => item.order_code)
          .map((item) => String(item.order_code).trim());

        // 查询与订单号冲突的订单
        let existingOrdersByOrderCode = [];
        if (orderCodes.length > 0) {
          this.logger.debug('查询数据库中已存在的订单号:', orderCodes);

          // 使用 In 查询可能因为类型问题导致匹配失败，这里改用 createQueryBuilder 和 LIKE 查询
          try {
            existingOrdersByOrderCode = await this.orderRepository.find({
              where: { Order_Code: In(orderCodes) },
            });

            // 如果查询结果为空，尝试使用 createQueryBuilder 和 OR 条件进行查询
            if (
              existingOrdersByOrderCode.length === 0 &&
              orderCodes.length > 0
            ) {
              this.logger.debug('使用 In 查询未找到订单，尝试使用 OR 条件查询');

              const queryBuilder =
                this.orderRepository.createQueryBuilder('order');
              const conditions = [];

              // 为每个订单号添加一个条件
              orderCodes.forEach((code, index) => {
                conditions.push(`order.Order_Code = :code${index}`);
                queryBuilder.setParameter(`code${index}`, code);
              });

              // 组合所有条件
              queryBuilder.where(conditions.join(' OR '));

              existingOrdersByOrderCode = await queryBuilder.getMany();
            }

            this.logger.debug(
              '通过订单号查询到的已存在订单数:',
              existingOrdersByOrderCode.length,
            );
            if (existingOrdersByOrderCode.length > 0) {
              this.logger.debug('查询到的订单示例:', {
                Order_Code: existingOrdersByOrderCode[0].Order_Code,
                Type: typeof existingOrdersByOrderCode[0].Order_Code,
              });
            }
          } catch (error) {
            this.logger.error('查询订单号时发生错误:', error);
          }
        }

        // 查询与身份证号关联的已有订单
        const existingOrdersByUserId = await this.orderRepository
          .createQueryBuilder('order')
          .where('order.UserID IN (:...customerIds)', { customerIds })
          .getMany();

        this.logger.debug(
          '通过身份证号查询到的已存在订单数:',
          existingOrdersByUserId.length,
        );

        // 整理出按身份证号分组的订单
        const ordersByCustomerId = new Map();
        existingOrdersByUserId.forEach((order) => {
          if (!ordersByCustomerId.has(order.UserID)) {
            ordersByCustomerId.set(order.UserID, []);
          }
          ordersByCustomerId.get(order.UserID).push(order);
        });

        // 提前生成同批数据的HM前缀订单号，以便正确检测冲突
        // 为没有订单号的数据生成顺序流水号（仅用于冲突检测，不修改原始数据）
        const itemsWithGeneratedOrderCodes = [...data];
        try {
          // 计算需要生成多少个新的流水号
          const needOrderCodeCount = itemsWithGeneratedOrderCodes.filter(
            (item) => !item.order_code,
          ).length;

          if (needOrderCodeCount > 0) {
            this.logger.debug(
              `需要为 ${needOrderCodeCount} 条数据预生成流水号用于冲突检测`,
            );

            // 查询数据库中现有的以"HM"开头的订单号
            let maxNumber = 0;

            try {
              // 使用原生SQL查询获取最大订单号
              const result = await this.orderRepository.query(`
                SELECT Order_Code 
                FROM Orders 
                WHERE Order_Code LIKE 'HM%' 
                ORDER BY Order_Code DESC 
                LIMIT 100
              `);

              // 处理查询结果
              if (result && result.length > 0) {
                this.logger.debug(`查询到 ${result.length} 个HM开头的订单号`);

                for (const order of result) {
                  if (order.Order_Code && order.Order_Code.startsWith('HM')) {
                    const numberPart = order.Order_Code.substring(2);
                    const number = parseInt(numberPart, 10);
                    if (!isNaN(number) && number > maxNumber) {
                      maxNumber = number;
                    }
                  }
                }
              }
            } catch (error) {
              this.logger.error('查询订单号失败:', error);
              // 失败时使用0作为起始值
              maxNumber = 0;
            }

            this.logger.debug(`当前最大序号是: ${maxNumber}`);

            // 为每个没有订单号的数据生成临时序号用于检测冲突
            let currentNumber = maxNumber;

            itemsWithGeneratedOrderCodes.forEach((item) => {
              if (!item.order_code) {
                currentNumber++;
                // 生成10位数字，左侧填充0
                const numberString = currentNumber.toString().padStart(10, '0');
                item._generatedOrderCode = 'HM' + numberString;
                this.logger.debug(
                  '为数据预生成流水号用于冲突检测:',
                  item._generatedOrderCode,
                );
              }
            });
          }
        } catch (error) {
          this.logger.error('预生成流水号失败:', error);
        }

        // 处理冲突逻辑
        // 首先，标记出每个身份证号的第一条记录，其他记录应该被视为冲突
        const processedCustomerIds = new Set();

        for (const item of itemsWithGeneratedOrderCodes) {
          // 清晰地记录开始处理哪条数据
          this.logger.debug('检查数据是否存在冲突:', {
            customer_id: item.customer_id,
            order_code: item.order_code,
          });

          // 情况3（最高优先级）：如果库中存在与上传数据相同的订单号
          // 无论订单号是什么格式，只要重复就进入覆盖选项页面
          let hasConflict = false; // 添加一个标记，表示该条数据是否已经被标记为冲突
          if (item.order_code) {
            // 只检查已填订单号的数据
            // 确保类型一致，将两侧都转为字符串进行比较
            const itemOrderCode = String(item.order_code).trim();
            const existingOrderWithSameCode = existingOrdersByOrderCode.find(
              (order) => String(order.Order_Code).trim() === itemOrderCode,
            );

            if (existingOrderWithSameCode) {
              this.logger.debug(
                '检测到情况3（最高优先级）：订单号重复，添加到冲突列表',
                {
                  order_code: item.order_code,
                  existing_user_id: existingOrderWithSameCode.UserID,
                },
              );

              result.conflicts.push({
                existing: {
                  order_code: existingOrderWithSameCode.Order_Code,
                  customer_id: existingOrderWithSameCode.UserID,
                  order_time: existingOrderWithSameCode.Order_Time,
                },
                new: item,
                type: 'existing_order',
                message: `订单号 ${item.order_code} 在数据库中已存在（订单号重复，高优先级冲突）`,
              });

              hasConflict = true; // 标记该记录已有冲突
              continue; // 跳过此条数据的其他检查
            }
          }

          // 如果已经标记为冲突，跳过后续检查
          if (hasConflict) continue;

          // 情况1（次优先级）：身份证号相同且库中订单号是HM开头
          const existingOrdersForCustomer =
            ordersByCustomerId.get(item.customer_id) || [];

          if (existingOrdersForCustomer.length > 0) {
            // 检查是否有HM开头的流水号
            const hmOrders = existingOrdersForCustomer.filter(
              (order) => order.Order_Code && order.Order_Code.startsWith('HM'),
            );

            // 修改判断条件：只有当上传数据没有订单号或订单号也是HM开头时，才标记为冲突
            // 添加类型检查，确保order_code是字符串类型再调用startsWith方法
            if (
              hmOrders.length > 0 &&
              (!item.order_code ||
                (item.order_code &&
                  typeof item.order_code === 'string' &&
                  item.order_code.startsWith('HM')))
            ) {
              // 找到相同身份证号且有HM开头的流水号
              const hmOrder = hmOrders[0]; // 取第一个HM前缀订单

              this.logger.debug(
                '检测到情况1（次优先级）：相同身份证号且订单号以HM开头，添加到冲突列表',
                {
                  customerId: item.customer_id,
                  existingOrderCode: hmOrder.Order_Code,
                },
              );

              result.conflicts.push({
                existing: {
                  order_code: hmOrder.Order_Code,
                  customer_id: hmOrder.UserID,
                  order_time: hmOrder.Order_Time,
                },
                new: item,
                type: 'existing_customer_with_hm_order',
                message: `身份证号 ${item.customer_id} 在数据库中已存在且具有HM开头的订单号 ${hmOrder.Order_Code}（次优先级冲突）`,
              });

              hasConflict = true; // 标记该记录已有冲突
              continue; // 跳过此条数据的后续检查
            }

            // 情况2（最低优先级）：身份证号相同但订单号不是HM开头
            // 允许直接导入，不添加到冲突列表
            this.logger.debug(
              '检测到情况2（最低优先级）：相同身份证号但订单号不以HM开头，允许直接导入',
              {
                customerId: item.customer_id,
                existingOrders: existingOrdersForCustomer.map(
                  (o) => o.Order_Code,
                ),
              },
            );
            // 无需特殊处理，程序将继续执行导入流程
          }

          // 如果已经标记为冲突，跳过后续检查
          if (hasConflict) continue;

          // 批次内相同身份证号的处理
          if (processedCustomerIds.has(item.customer_id)) {
            // 同一批次中的重复身份证号
            const firstItemWithSameId = itemsWithGeneratedOrderCodes.find(
              (batchItem) => batchItem.customer_id === item.customer_id,
            );

            // 获取用于显示的订单号
            const displayOrderCode =
              firstItemWithSameId.order_code ||
              firstItemWithSameId._generatedOrderCode ||
              'HM[自动生成]';

            this.logger.debug('检测到批次内重复身份证号，添加到冲突列表', {
              customerId: item.customer_id,
              firstRecordOrderCode: displayOrderCode,
            });

            result.conflicts.push({
              existing: {
                order_code: displayOrderCode,
                customer_id: firstItemWithSameId.customer_id,
                order_time: new Date(), // 使用当前时间作为批次内临时记录的时间
              },
              new: item,
              type: 'duplicate_customer_in_batch',
              message: `身份证号 ${item.customer_id} 在本批次数据中重复，只有第一条记录会被处理`,
            });

            hasConflict = true; // 标记该记录已有冲突
            continue; // 跳过后续处理
          }

          // 标记该身份证号已处理过一条记录
          processedCustomerIds.add(item.customer_id);
          item._processed = true; // 标记该记录已处理
        }

        // 如果有冲突，返回冲突信息，让用户选择如何处理
        if (result.conflicts.length > 0) {
          this.logger.warn('发现冲突，中止导入:', result.conflicts);
          return result;
        }
      }

      // 再次生成流水号，这次是真正用于导入的流水号
      // 为没有订单号的数据生成顺序流水号
      try {
        // 计算需要生成多少个新的流水号
        const needOrderCodeCount = data.filter(
          (item) => !item.order_code,
        ).length;

        if (needOrderCodeCount > 0) {
          this.logger.debug(`需要为 ${needOrderCodeCount} 条数据生成流水号`);

          // 查询数据库中现有的以"HM"开头的订单号
          let maxNumber = 0;

          try {
            // 使用原生SQL查询获取最大订单号，提高查询稳定性
            const result = await this.orderRepository.query(`
              SELECT Order_Code 
              FROM Orders 
              WHERE Order_Code LIKE 'HM%' 
              ORDER BY Order_Code DESC 
              LIMIT 100
            `);

            // 处理查询结果
            if (result && result.length > 0) {
              this.logger.debug(`查询到 ${result.length} 个HM开头的订单号`);

              for (const order of result) {
                if (order.Order_Code && order.Order_Code.startsWith('HM')) {
                  const numberPart = order.Order_Code.substring(2);
                  const number = parseInt(numberPart, 10);
                  if (!isNaN(number) && number > maxNumber) {
                    maxNumber = number;
                  }
                }
              }
            } else {
              this.logger.debug('未查询到HM开头的订单号，从1开始生成');
            }
          } catch (queryError) {
            this.logger.error('查询订单号失败，使用备选查询方法:', queryError);

            // 备选查询方法，使用TypeORM的createQueryBuilder
            try {
              const existingHMOrders = await this.orderRepository
                .createQueryBuilder('order')
                .where('order.Order_Code LIKE :prefix', { prefix: 'HM%' })
                .orderBy('order.Order_Code', 'DESC')
                .limit(100)
                .getMany();

              this.logger.debug(
                `备选查询到 ${existingHMOrders.length} 个HM开头的订单号`,
              );

              if (existingHMOrders.length > 0) {
                for (const order of existingHMOrders) {
                  if (order.Order_Code && order.Order_Code.startsWith('HM')) {
                    const numberPart = order.Order_Code.substring(2);
                    const number = parseInt(numberPart, 10);
                    if (!isNaN(number) && number > maxNumber) {
                      maxNumber = number;
                    }
                  }
                }
              }
            } catch (backupError) {
              this.logger.error(
                '备选查询也失败，假设最大订单号为0:',
                backupError,
              );
              // 不再使用随机数，仍然从1开始顺序生成
            }
          }

          this.logger.debug(`当前最大序号是: ${maxNumber}`);

          // 为每个没有订单号的数据生成新的序号
          let currentNumber = maxNumber;

          data.forEach((item) => {
            if (!item.order_code) {
              currentNumber++;
              // 生成10位数字，左侧填充0
              const numberString = currentNumber.toString().padStart(10, '0');
              item.order_code = 'HM' + numberString;
              this.logger.debug('为数据生成顺序流水号:', item.order_code);
            }
          });
        }
      } catch (error) {
        this.logger.error('生成顺序流水号失败，使用简单序号生成:', error);

        // 不再使用随机生成，改为简单序号(从1开始)
        let startNumber = 1;

        try {
          // 尝试最简单的SQL查询获取可能的最大值
          const simpleResult = await this.orderRepository.query(`
            SELECT MAX(Order_Code) as maxCode
            FROM Orders 
            WHERE Order_Code LIKE 'HM%'
          `);

          if (simpleResult && simpleResult[0] && simpleResult[0].maxCode) {
            const simpleMaxCode = simpleResult[0].maxCode;
            if (simpleMaxCode.startsWith('HM')) {
              const simpleNumberPart = simpleMaxCode.substring(2);
              const simpleNumber = parseInt(simpleNumberPart, 10);
              if (!isNaN(simpleNumber)) {
                startNumber = simpleNumber + 1;
                this.logger.debug(`最简单查询获取到起始序号: ${startNumber}`);
              }
            }
          }
        } catch (simpleError) {
          this.logger.error('最简单查询也失败，使用默认序号1:', simpleError);
        }

        // 使用简单序号从startNumber开始分配
        let simpleCurrentNumber = startNumber - 1;
        data.forEach((item) => {
          if (!item.order_code) {
            simpleCurrentNumber++;
            const simpleNumberString = simpleCurrentNumber
              .toString()
              .padStart(10, '0');
            item.order_code = 'HM' + simpleNumberString;
            this.logger.debug('使用简单序号生成流水号:', item.order_code);
          }
        });
      }

      // 处理每条数据
      for (const item of data) {
        try {
          this.logger.debug('开始处理数据:', item);

          // 验证必填字段
          const missingFields = requiredFields.filter((field) => !item[field]);
          if (missingFields.length > 0) {
            const errorMsg = `缺少必填字段: ${missingFields.join(', ')}`;
            this.logger.warn(errorMsg, item);
            result.errors.push({
              data: item,
              error: errorMsg,
            });
            result.failed++;
            continue;
          }

          // 检查客户是否已存在
          const existingCustomer = existingCustomerMap.get(item.customer_id);
          if (existingCustomer) {
            // 检查是否有数据不一致
            if (
              existingCustomer.name !== item.name ||
              existingCustomer.phone !== item.phone ||
              existingCustomer.gender !== item.gender ||
              (existingCustomer.birthday &&
                item.birthday &&
                new Date(existingCustomer.birthday).toISOString() !==
                  new Date(item.birthday).toISOString())
            ) {
              // 记录客户信息差异，但不视为冲突，会在保存时直接更新客户信息
              const diffMsg = `客户信息不一致: ${item.customer_id}，将自动更新客户信息`;
              this.logger.debug(diffMsg, {
                existing: existingCustomer,
                new: item,
              });
            }
          }

          // 记录冲突处理的开始
          if (overwriteExisting && item._conflict_type) {
            this.logger.debug('处理覆盖模式下的冲突数据:', {
              conflict_type: item._conflict_type,
              existing_order_code: item._existing_order_code,
              customer_id: item.customer_id,
            });
          }

          // 如果没有冲突，直接导入数据
          await this.saveCustomerData(item, overwriteExisting);
          this.logger.debug('数据导入成功:', item.customer_id);
          result.success++;
        } catch (error) {
          const errorMsg = `导入数据失败: ${error.message}`;
          this.logger.error(errorMsg, error.stack);
          this.logger.error('导入失败的数据:', JSON.stringify(item));
          result.errors.push({
            data: item,
            error: error.message,
          });
          result.failed++;
        }
      }
    } catch (error) {
      this.logger.error('导入过程中发生全局错误:', error);
      throw error;
    }

    this.logger.debug('导入结果:', result);
    return result;
  }

  /**
   * 保存客户数据到数据库
   * @param data 客户数据
   * @param overwriteExisting 是否覆盖已存在的订单数据
   */
  private async saveCustomerData(
    data: any,
    overwriteExisting: boolean = false,
  ): Promise<void> {
    this.logger.debug('开始保存客户数据:', data.customer_id);

    // 检查是否为冲突数据，以及冲突类型
    if (data._conflict_type) {
      this.logger.debug('处理冲突数据:', {
        conflict_type: data._conflict_type,
        existing_order_code: data._existing_order_code,
      });
    }

    // 获取Excel对应的数据源记录
    const dataSource = await this.dataSourceService.findByTag('excel');
    if (!dataSource) {
      this.logger.error('找不到Excel数据源记录');
      throw new Error('找不到Excel数据源记录');
    }

    await this.customerRepository.manager.transaction(
      async (transactionalEntityManager) => {
        try {
          // 声明变量
          let savedCustomer, savedOrder, savedSummary, savedReview;

          // 1. 保存客户信息
          this.logger.debug('准备保存客户信息');

          // 先检查客户是否已存在
          let existingCustomer;
          try {
            existingCustomer = await transactionalEntityManager.findOne(
              CustomerEntity,
              {
                where: { customer_id: data.customer_id },
              },
            );
          } catch (error) {
            this.logger.error('查询客户信息失败:', error);
            throw new Error(`查询客户信息失败: ${error.message}`);
          }

          if (existingCustomer) {
            this.logger.debug('客户已存在，更新客户信息:', existingCustomer);
            // 更新客户信息
            existingCustomer.name = data.name;
            existingCustomer.phone = data.phone;
            existingCustomer.gender = data.gender;
            // 明确处理生日字段，允许清空
            if (
              data.birthday === '' ||
              data.birthday === null ||
              data.birthday === undefined
            ) {
              existingCustomer.birthday = null;
            } else if (data.birthday) {
              try {
                existingCustomer.birthday = new Date(data.birthday);
              } catch (error) {
                this.logger.error('解析生日日期失败:', error);
                throw new Error(`无效的生日日期格式: ${data.birthday}`);
              }
            }

            try {
              savedCustomer = await transactionalEntityManager.save(
                CustomerEntity,
                existingCustomer,
              );
              this.logger.debug('客户信息更新成功:', savedCustomer);
            } catch (error) {
              this.logger.error('更新客户信息失败:', error);
              throw new Error(`更新客户信息失败: ${error.message}`);
            }
          } else {
            // 创建新客户
            const customer = new CustomerEntity();
            customer.customer_id = data.customer_id;
            customer.name = data.name;
            customer.phone = data.phone;
            customer.gender = data.gender;
            if (data.birthday) {
              try {
                customer.birthday = new Date(data.birthday);
              } catch (error) {
                this.logger.error('解析生日日期失败:', error);
                throw new Error(`无效的生日日期格式: ${data.birthday}`);
              }
            }

            try {
              savedCustomer = await transactionalEntityManager.save(
                CustomerEntity,
                customer,
              );
              this.logger.debug('客户信息保存成功:', savedCustomer);
            } catch (error) {
              this.logger.error('保存客户信息失败:', error);
              throw new Error(`保存客户信息失败: ${error.message}`);
            }
          }

          // 2. 保存订单信息
          // 针对不同的冲突情况做特殊处理

          // 情况3: 如果是订单号重复的冲突
          if (
            data._conflict_type === 'existing_order' &&
            overwriteExisting &&
            data.order_code
          ) {
            this.logger.debug(
              '处理情况3冲突(订单号重复)的覆盖操作:',
              data.order_code,
            );

            // 查找已有的订单
            let existingOrder;
            try {
              existingOrder = await transactionalEntityManager.findOne(
                OrderEntity,
                {
                  where: { Order_Code: data.order_code },
                },
              );
            } catch (error) {
              this.logger.error('查询已有订单失败:', error);
              throw new Error(`查询已有订单失败: ${error.message}`);
            }

            if (existingOrder) {
              this.logger.debug(
                '找到已有订单，更新订单信息:',
                existingOrder.Order_Code,
              );

              // 更新订单关联的客户ID
              existingOrder.UserID = data.customer_id;

              // 更新订单时间
              let orderTime;
              try {
                if (data.order_time) {
                  if (typeof data.order_time === 'string') {
                    orderTime = new Date(data.order_time);
                  } else if (data.order_time instanceof Date) {
                    orderTime = data.order_time;
                  } else {
                    orderTime = new Date();
                  }

                  // 确保时间部分不全为0
                  if (
                    orderTime.getHours() === 0 &&
                    orderTime.getMinutes() === 0 &&
                    orderTime.getSeconds() === 0
                  ) {
                    const now = new Date();
                    orderTime.setHours(
                      now.getHours(),
                      now.getMinutes(),
                      now.getSeconds(),
                    );
                    orderTime.setSeconds(Math.floor(Math.random() * 60));
                  }
                } else {
                  const now = new Date();
                  now.setSeconds(Math.floor(Math.random() * 60));
                  orderTime = now;
                }

                existingOrder.Order_Time = orderTime;
                this.logger.debug('更新订单时间:', existingOrder.Order_Time);
              } catch (error) {
                this.logger.error('处理订单时间失败:', error);
                throw new Error(`无效的订单时间格式: ${data.order_time}`);
              }

              try {
                savedOrder = await transactionalEntityManager.save(
                  OrderEntity,
                  existingOrder,
                );

                // 更新额外字段
                if (data.order_type !== undefined) {
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET Order_Type = ? 
                  WHERE OrderID = ?
                `,
                    [
                      data.order_type === '' ? null : data.order_type,
                      existingOrder.OrderID,
                    ],
                  );
                }

                await transactionalEntityManager.query(
                  `
                UPDATE Orders 
                SET Check_Group_ID = ?, Check_Group_Name = ? 
                WHERE OrderID = ?
              `,
                  [
                    data.check_group_id === ''
                      ? null
                      : data.check_group_id || null,
                    data.check_group_name === ''
                      ? null
                      : data.check_group_name || null,
                    existingOrder.OrderID,
                  ],
                );

                // 更新数据来源
                await transactionalEntityManager.query(
                  `
                UPDATE Orders 
                SET data_source = ? 
                WHERE OrderID = ?
              `,
                  [dataSource.id, existingOrder.OrderID],
                );

                this.logger.debug('订单信息更新成功:', savedOrder.Order_Code);
              } catch (error) {
                this.logger.error('更新订单信息失败:', error);
                throw new Error(`更新订单信息失败: ${error.message}`);
              }

              // 成功处理订单冲突后，不需要创建新订单
              // 设置order_code确保后续处理正确
              data.order_code = existingOrder.Order_Code;
            } else {
              // 这种情况不应该发生，因为冲突检测已经确认订单号存在
              this.logger.warn(
                `未找到声明的订单 ${data.order_code}，将尝试创建新订单`,
              );
            }
          }
          // 情况1: 如果是身份证号相同且有HM订单的冲突
          else if (
            data._conflict_type === 'existing_customer_with_hm_order' &&
            overwriteExisting &&
            data._existing_order_code
          ) {
            this.logger.debug(
              '处理情况1冲突(相同身份证号且有HM订单)的覆盖操作',
            );

            // 找到原有的HM前缀订单
            let existingOrder;
            try {
              existingOrder = await transactionalEntityManager.findOne(
                OrderEntity,
                {
                  where: { Order_Code: data._existing_order_code },
                },
              );
            } catch (error) {
              this.logger.error('查询已有订单失败:', error);
              throw new Error(`查询已有订单失败: ${error.message}`);
            }

            if (existingOrder) {
              this.logger.debug(
                '找到已有HM订单，更新订单信息而不创建新订单:',
                existingOrder.Order_Code,
              );

              // 更新订单信息，但保留原有的订单号
              let orderTime;
              try {
                if (data.order_time) {
                  if (typeof data.order_time === 'string') {
                    orderTime = new Date(data.order_time);
                  } else if (data.order_time instanceof Date) {
                    orderTime = data.order_time;
                  } else {
                    orderTime = new Date();
                  }

                  // 确保时间部分不全为0
                  if (
                    orderTime.getHours() === 0 &&
                    orderTime.getMinutes() === 0 &&
                    orderTime.getSeconds() === 0
                  ) {
                    const now = new Date();
                    orderTime.setHours(
                      now.getHours(),
                      now.getMinutes(),
                      now.getSeconds(),
                    );
                    orderTime.setSeconds(Math.floor(Math.random() * 60));
                  }
                } else {
                  const now = new Date();
                  now.setSeconds(Math.floor(Math.random() * 60));
                  orderTime = now;
                }

                existingOrder.Order_Time = orderTime;
                this.logger.debug('更新订单时间:', existingOrder.Order_Time);
              } catch (error) {
                this.logger.error('处理订单时间失败:', error);
                throw new Error(`无效的订单时间格式: ${data.order_time}`);
              }

              try {
                savedOrder = await transactionalEntityManager.save(
                  OrderEntity,
                  existingOrder,
                );

                // 更新额外字段
                if (data.order_type !== undefined) {
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET Order_Type = ? 
                  WHERE OrderID = ?
                `,
                    [
                      data.order_type === '' ? null : data.order_type,
                      existingOrder.OrderID,
                    ],
                  );
                }

                await transactionalEntityManager.query(
                  `
                UPDATE Orders 
                SET Check_Group_ID = ?, Check_Group_Name = ? 
                WHERE OrderID = ?
              `,
                  [
                    data.check_group_id === ''
                      ? null
                      : data.check_group_id || null,
                    data.check_group_name === ''
                      ? null
                      : data.check_group_name || null,
                    existingOrder.OrderID,
                  ],
                );

                // 更新数据来源
                await transactionalEntityManager.query(
                  `
                UPDATE Orders 
                SET data_source = ? 
                WHERE OrderID = ?
              `,
                  [dataSource.id, existingOrder.OrderID],
                );

                this.logger.debug(
                  '订单信息更新成功，使用原有订单号:',
                  savedOrder.Order_Code,
                );
              } catch (error) {
                this.logger.error('更新订单信息失败:', error);
                throw new Error(`更新订单信息失败: ${error.message}`);
              }

              // 保存订单成功后，跳转到体检记录处理部分
              // 注意：需要设置data.order_code为已有的订单号，确保后续处理正确
              data.order_code = existingOrder.Order_Code;
            } else {
              this.logger.warn(
                `未找到声明的HM订单 ${data._existing_order_code}，将创建新订单`,
              );
              // 如果找不到已有订单，则按照普通逻辑处理（创建新订单）
            }
          } else {
            // 正常的订单保存逻辑（非冲突或未选择覆盖）
            this.logger.debug('准备保存/更新订单信息');

            // 先检查订单是否已存在
            let existingOrder;
            try {
              existingOrder = await transactionalEntityManager.findOne(
                OrderEntity,
                {
                  where: { Order_Code: data.order_code },
                },
              );
            } catch (error) {
              this.logger.error('查询订单信息失败:', error);
              throw new Error(`查询订单信息失败: ${error.message}`);
            }

            if (existingOrder) {
              if (overwriteExisting) {
                this.logger.debug('订单已存在，覆盖订单信息:', existingOrder);

                // 更新订单信息
                existingOrder.UserID = data.customer_id;

                // 确保订单时间格式正确
                if (data.order_time) {
                  let orderTime;
                  try {
                    if (typeof data.order_time === 'string') {
                      // 如果是字符串，尝试解析为日期
                      orderTime = new Date(data.order_time);
                      this.logger.debug('订单时间(字符串):', data.order_time);
                    } else if (data.order_time instanceof Date) {
                      // 如果已经是日期对象，直接使用
                      orderTime = data.order_time;
                      this.logger.debug('订单时间(日期对象):', data.order_time);
                    } else {
                      // 如果都不是，使用当前时间
                      orderTime = new Date();
                      this.logger.debug('订单时间(默认当前时间):', orderTime);
                    }

                    // 确保每条数据的时间部分不同，避免相同日期不同记录被当作重复
                    // 如果时间部分全是0（00:00:00），这可能是因为Excel中只有日期没有时间
                    if (
                      orderTime.getHours() === 0 &&
                      orderTime.getMinutes() === 0 &&
                      orderTime.getSeconds() === 0
                    ) {
                      // 获取当前时间
                      const now = new Date();
                      // 设置小时和分钟与当前时间相同
                      orderTime.setHours(
                        now.getHours(),
                        now.getMinutes(),
                        now.getSeconds(),
                      );
                      // 增加一个随机的秒数（0-59），确保每条记录的时间都不同
                      orderTime.setSeconds(Math.floor(Math.random() * 60));
                      this.logger.debug(
                        '调整后的订单时间(随机化秒数):',
                        orderTime,
                      );
                    }

                    existingOrder.Order_Time = orderTime;
                    this.logger.debug(
                      '最终订单时间:',
                      existingOrder.Order_Time,
                    );
                  } catch (error) {
                    this.logger.error('处理订单时间失败:', error);
                    throw new Error(`无效的订单时间格式: ${data.order_time}`);
                  }
                } else {
                  // 如果没有提供订单时间，使用当前时间
                  const now = new Date();
                  // 增加一个随机的秒数，确保不同记录有不同的时间
                  now.setSeconds(Math.floor(Math.random() * 60));
                  existingOrder.Order_Time = now;
                  this.logger.debug(
                    '未提供订单时间，使用带随机秒数的当前时间:',
                    existingOrder.Order_Time,
                  );
                }

                try {
                  savedOrder = await transactionalEntityManager.save(
                    OrderEntity,
                    existingOrder,
                  );

                  // 更新额外的字段
                  if (data.order_type !== undefined) {
                    await transactionalEntityManager.query(
                      `
                    UPDATE Orders 
                    SET Order_Type = ? 
                    WHERE OrderID = ?
                  `,
                      [
                        data.order_type === '' ? null : data.order_type,
                        existingOrder.OrderID,
                      ],
                    );
                  }

                  // 允许清空团检组信息
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET Check_Group_ID = ?, Check_Group_Name = ? 
                  WHERE OrderID = ?
                `,
                    [
                      data.check_group_id === ''
                        ? null
                        : data.check_group_id || null,
                      data.check_group_name === ''
                        ? null
                        : data.check_group_name || null,
                      existingOrder.OrderID,
                    ],
                  );

                  // 设置数据来源为Excel导入对应的ID
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET data_source = ? 
                  WHERE OrderID = ?
                `,
                    [dataSource.id, existingOrder.OrderID],
                  );

                  this.logger.debug('订单信息更新成功:', savedOrder);
                } catch (error) {
                  this.logger.error('更新订单信息失败:', error);
                  throw new Error(`更新订单信息失败: ${error.message}`);
                }
              } else {
                this.logger.warn('订单已存在，跳过订单保存:', existingOrder);
                savedOrder = existingOrder;
              }
            } else {
              // 创建新订单
              const order = new OrderEntity();
              order.OrderID = uuidv4();
              order.UserID = data.customer_id;
              order.Order_Code = data.order_code;

              // 确保订单时间格式正确
              if (data.order_time) {
                let orderTime;
                try {
                  if (typeof data.order_time === 'string') {
                    // 如果是字符串，尝试解析为日期
                    orderTime = new Date(data.order_time);
                    this.logger.debug('订单时间(字符串):', data.order_time);
                  } else if (data.order_time instanceof Date) {
                    // 如果已经是日期对象，直接使用
                    orderTime = data.order_time;
                    this.logger.debug('订单时间(日期对象):', data.order_time);
                  } else {
                    // 如果都不是，使用当前时间
                    orderTime = new Date();
                    this.logger.debug('订单时间(默认当前时间):', orderTime);
                  }

                  // 确保每条数据的时间部分不同，避免相同日期不同记录被当作重复
                  // 如果时间部分全是0（00:00:00），这可能是因为Excel中只有日期没有时间
                  if (
                    orderTime.getHours() === 0 &&
                    orderTime.getMinutes() === 0 &&
                    orderTime.getSeconds() === 0
                  ) {
                    // 获取当前时间
                    const now = new Date();
                    // 设置小时和分钟与当前时间相同
                    orderTime.setHours(
                      now.getHours(),
                      now.getMinutes(),
                      now.getSeconds(),
                    );
                    // 增加一个随机的秒数（0-59），确保每条记录的时间都不同
                    orderTime.setSeconds(Math.floor(Math.random() * 60));
                    this.logger.debug(
                      '调整后的订单时间(随机化秒数):',
                      orderTime,
                    );
                  }

                  order.Order_Time = orderTime;
                  this.logger.debug('最终订单时间:', order.Order_Time);
                } catch (error) {
                  this.logger.error('处理订单时间失败:', error);
                  throw new Error(`无效的订单时间格式: ${data.order_time}`);
                }
              } else {
                // 如果没有提供订单时间，使用当前时间
                const now = new Date();
                // 增加一个随机的秒数，确保不同记录有不同的时间
                now.setSeconds(Math.floor(Math.random() * 60));
                order.Order_Time = now;
                this.logger.debug(
                  '未提供订单时间，使用带随机秒数的当前时间:',
                  order.Order_Time,
                );
              }

              try {
                savedOrder = await transactionalEntityManager.save(
                  OrderEntity,
                  order,
                );

                // 添加额外的字段
                if (data.order_type !== undefined) {
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET Order_Type = ? 
                  WHERE OrderID = ?
                `,
                    [
                      data.order_type === '' ? null : data.order_type,
                      order.OrderID,
                    ],
                  );
                }

                if (data.check_group_id || data.check_group_name) {
                  await transactionalEntityManager.query(
                    `
                  UPDATE Orders 
                  SET Check_Group_ID = ?, Check_Group_Name = ? 
                  WHERE OrderID = ?
                `,
                    [
                      data.check_group_id || null,
                      data.check_group_name || null,
                      order.OrderID,
                    ],
                  );
                }

                // 设置数据来源为Excel导入对应的ID
                await transactionalEntityManager.query(
                  `
                UPDATE Orders 
                SET data_source = ? 
                WHERE OrderID = ?
              `,
                  [dataSource.id, order.OrderID],
                );

                this.logger.debug('订单信息保存成功:', savedOrder);
              } catch (error) {
                this.logger.error('保存订单信息失败:', error);
                throw new Error(`保存订单信息失败: ${error.message}`);
              }
            }
          }

          // 3. 保存体检记录
          if (
            data.height ||
            data.weight ||
            data.bmi ||
            data.waist ||
            data.hip ||
            data.systolic_pressure ||
            data.diastolic_pressure
          ) {
            // 将整个体检记录处理包装在try-catch中，避免影响主流程
            try {
              this.logger.debug('准备保存体检记录');
              let examDate = null;
              if (data.exam_date) {
                try {
                  examDate = new Date(data.exam_date);
                } catch (error) {
                  this.logger.error('解析体检日期失败:', error);
                  // 不抛出错误，继续处理
                  this.logger.debug('使用NULL作为体检日期');
                }
              } else {
                // 如果没有提供体检日期，先尝试保存为NULL
                examDate = null;
                this.logger.debug('未提供体检日期，尝试保存为NULL');
              }

              // 首先检查表是否存在，不存在则尝试创建
              try {
                const tableExists = await transactionalEntityManager.query(`
                SELECT COUNT(*) as count FROM information_schema.tables 
                WHERE table_schema = DATABASE() 
                AND table_name = 'Physical_Exam_Record'
              `);

                if (tableExists[0].count === 0) {
                  // 表不存在，尝试创建表
                  this.logger.warn('Physical_Exam_Record表不存在，尝试创建表');
                  await transactionalEntityManager.query(`
                  CREATE TABLE Physical_Exam_Record (
                    ID INT AUTO_INCREMENT PRIMARY KEY,
                    customer_id VARCHAR(20) NOT NULL,
                    order_code VARCHAR(50) NOT NULL,
                    exam_date DATE NULL,
                    height DECIMAL(5,2),
                    weight DECIMAL(5,2),
                    bmi DECIMAL(5,2),
                    waist DECIMAL(5,2),
                    hip DECIMAL(5,2),
                    systolic_pressure INT,
                    diastolic_pressure INT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_customer_id (customer_id),
                    INDEX idx_order_code (order_code)
                  )
                `);
                  this.logger.log('成功创建Physical_Exam_Record表');
                }
              } catch (error) {
                this.logger.error(
                  '检查或创建Physical_Exam_Record表失败:',
                  error,
                );
                // 继续执行，尝试正常处理，不影响事务
              }

              // 先检查体检记录是否已存在
              let existingRecord = false;

              // 只使用大写表名 Physical_Exam_Record
              const recordExists = await transactionalEntityManager.query(`
              SELECT COUNT(*) as count FROM information_schema.tables 
              WHERE table_schema = DATABASE() 
              AND table_name = 'Physical_Exam_Record'
            `);

              if (recordExists[0].count > 0) {
                // 表存在，检查记录是否存在
                const records = await transactionalEntityManager.query(
                  `
                SELECT * FROM Physical_Exam_Record 
                WHERE customer_id = ? AND order_code = ?
              `,
                  [data.customer_id.toString(), data.order_code.toString()],
                );

                if (records && records.length > 0) {
                  existingRecord = true;
                  this.logger.debug('体检记录已存在，更新记录:', records[0]);

                  // 如果没有体检日期且数据库需要非空值，则使用当前日期
                  if (examDate === null) {
                    const columnInfo = await transactionalEntityManager.query(`
                    SELECT column_name, is_nullable
                    FROM information_schema.columns
                    WHERE table_schema = DATABASE()
                    AND table_name = 'Physical_Exam_Record'
                    AND column_name = 'exam_date'
                  `);

                    if (
                      columnInfo &&
                      columnInfo.length > 0 &&
                      columnInfo[0].is_nullable === 'NO'
                    ) {
                      examDate = new Date();
                      this.logger.debug(
                        '体检日期字段不允许为NULL，使用当前日期:',
                        examDate,
                      );
                    }
                  }

                  // 更新记录，允许字段清空
                  await transactionalEntityManager.query(
                    `
                  UPDATE Physical_Exam_Record 
                  SET exam_date = ?, height = ?, weight = ?, bmi = ?, waist = ?, hip = ?, 
                      systolic_pressure = ?, diastolic_pressure = ?
                  WHERE customer_id = ? AND order_code = ?
                `,
                    [
                      examDate,
                      data.height === '' ? null : data.height,
                      data.weight === '' ? null : data.weight,
                      data.bmi === '' ? null : data.bmi,
                      data.waist === '' ? null : data.waist,
                      data.hip === '' ? null : data.hip,
                      data.systolic_pressure === ''
                        ? null
                        : data.systolic_pressure,
                      data.diastolic_pressure === ''
                        ? null
                        : data.diastolic_pressure,
                      data.customer_id.toString(),
                      data.order_code.toString(),
                    ],
                  );
                }
              }

              // 如果记录不存在，创建新记录
              if (!existingRecord) {
                // 检查体检日期字段是否允许为NULL
                if (examDate === null) {
                  const columnInfo = await transactionalEntityManager.query(`
                  SELECT column_name, is_nullable
                  FROM information_schema.columns
                  WHERE table_schema = DATABASE()
                  AND table_name = 'Physical_Exam_Record'
                  AND column_name = 'exam_date'
                `);

                  if (
                    columnInfo &&
                    columnInfo.length > 0 &&
                    columnInfo[0].is_nullable === 'NO'
                  ) {
                    examDate = new Date();
                    this.logger.debug(
                      '体检日期字段不允许为NULL，使用当前日期:',
                      examDate,
                    );
                  }
                }

                // 使用大写表名插入数据
                this.logger.debug('插入新的体检记录');
                await transactionalEntityManager.query(
                  `
                INSERT INTO Physical_Exam_Record 
                (customer_id, order_code, exam_date, height, weight, bmi, waist, hip, systolic_pressure, diastolic_pressure)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `,
                  [
                    data.customer_id.toString(),
                    data.order_code.toString(),
                    examDate,
                    data.height === '' ? null : data.height,
                    data.weight === '' ? null : data.weight,
                    data.bmi === '' ? null : data.bmi,
                    data.waist === '' ? null : data.waist,
                    data.hip === '' ? null : data.hip,
                    data.systolic_pressure === ''
                      ? null
                      : data.systolic_pressure,
                    data.diastolic_pressure === ''
                      ? null
                      : data.diastolic_pressure,
                  ],
                );

                this.logger.debug('体检记录保存成功');
              }
            } catch (error) {
              // 记录错误但不抛出，这样不影响订单数据的保存
              this.logger.error(
                '保存体检记录失败，但继续执行其他操作:',
                error.message,
              );
            }
          }

          // 4. 如果有诊断信息，保存诊断和总结
          if (
            data.diagnosis_code ||
            data.diagnosis_name ||
            data.summary_advise ||
            data.consult_advise
          ) {
            this.logger.debug('准备保存诊断信息');
            try {
              // 检查是否有多个诊断名称（支持中文逗号和英文逗号分隔）
              // 先用中文逗号替换英文逗号，统一处理方式
              const normalizedDiagnosisName = data.diagnosis_name
                ? data.diagnosis_name.replace(/,/g, '，')
                : '';
              const normalizedDiagnosisCode = data.diagnosis_code
                ? data.diagnosis_code.replace(/,/g, '，')
                : '';

              const diagnosisNames = normalizedDiagnosisName
                ? normalizedDiagnosisName.split('，').map((name) => name.trim())
                : [''];
              const diagnosisCodes = normalizedDiagnosisCode
                ? normalizedDiagnosisCode.split('，').map((code) => code.trim())
                : Array(diagnosisNames.length).fill('');

              // 确保诊断代码和诊断名称数组长度一致
              while (diagnosisCodes.length < diagnosisNames.length) {
                diagnosisCodes.push('');
              }

              // 只有在有订单号且保存了订单的情况下才进行评审关联
              if (data.order_code && savedOrder && savedOrder.ID) {
                // 检查是否已存在评审
                let existingReview;
                let savedReview;
                try {
                  existingReview = await transactionalEntityManager.findOne(
                    ReviewEntity,
                    {
                      where: { OrderID: savedOrder.ID },
                    },
                  );

                  // 记录当前使用的OrderID值，帮助调试
                  this.logger.debug('查询评审使用的OrderID:', savedOrder.ID);
                  this.logger.debug(
                    '查询评审使用的OrderID类型:',
                    typeof savedOrder.ID,
                  );
                } catch (error) {
                  this.logger.error('查询评审信息失败:', error);
                  // 继续执行，尝试创建新评审
                }

                if (existingReview) {
                  this.logger.debug(
                    '评审已存在，使用现有评审:',
                    existingReview,
                  );
                  savedReview = existingReview;
                } else {
                  // 创建评审
                  const review = new ReviewEntity();
                  review.reviewId = uuidv4();
                  review.OrderID = savedOrder.ID;
                  review.ReportURL = '';

                  // 添加额外日志
                  this.logger.debug('创建评审使用的OrderID:', savedOrder.ID);
                  this.logger.debug(
                    '创建评审使用的OrderID类型:',
                    typeof savedOrder.ID,
                  );

                  savedReview = await transactionalEntityManager.save(
                    ReviewEntity,
                    review,
                  );
                  this.logger.debug('评审信息保存成功:', savedReview);
                }

                // 如果要删除之前的诊断信息（诊断代码和诊断名称都为空），则删除关联关系
                if (
                  (data.diagnosis_code === '' ||
                    data.diagnosis_code === null ||
                    data.diagnosis_code === undefined) &&
                  (data.diagnosis_name === '' ||
                    data.diagnosis_name === null ||
                    data.diagnosis_name === undefined)
                ) {
                  this.logger.debug('诊断信息为空，删除现有关联关系');

                  try {
                    // 删除该评审的所有总结关联
                    await transactionalEntityManager.delete(
                      ReviewSummaryEntity,
                      {
                        ReviewID: savedReview.ID,
                      },
                    );
                    this.logger.debug('成功删除总结关联关系');
                  } catch (error) {
                    this.logger.error('删除总结关联关系失败:', error);
                  }
                } else {
                  // 有诊断名称时，为每个诊断创建单独的总结和关联

                  // 先删除所有现有的关联，然后重新创建新的关联
                  try {
                    await transactionalEntityManager.delete(
                      ReviewSummaryEntity,
                      {
                        ReviewID: savedReview.ID,
                      },
                    );
                    this.logger.debug(
                      '成功删除原有总结关联关系，准备创建新关联',
                    );
                  } catch (error) {
                    this.logger.error('删除原有总结关联关系失败:', error);
                  }

                  // 为每个诊断名称创建一个总结实体并建立关联
                  for (let i = 0; i < diagnosisNames.length; i++) {
                    const diagnosisName = diagnosisNames[i];
                    const diagnosisCode = diagnosisCodes[i] || '';

                    // 跳过空的诊断名称
                    if (!diagnosisName) continue;

                    this.logger.debug(
                      `处理第${i + 1}个诊断: ${diagnosisName}, 代码: ${diagnosisCode}`,
                    );

                    // 先检查是否已存在相同的诊断
                    let existingSummary;
                    try {
                      // 尝试精确匹配诊断代码和诊断名称
                      if (diagnosisCode && diagnosisName) {
                        existingSummary =
                          await transactionalEntityManager.findOne(
                            SummaryEntity,
                            {
                              where: {
                                diagnosisCode: diagnosisCode,
                                diagnosisName: diagnosisName,
                              },
                            },
                          );
                      }

                      // 如果没有找到精确匹配的记录，则尝试按照诊断名称查找
                      if (!existingSummary && diagnosisName) {
                        existingSummary =
                          await transactionalEntityManager.findOne(
                            SummaryEntity,
                            {
                              where: {
                                diagnosisName: diagnosisName,
                              },
                            },
                          );
                      }

                      // 如果没有找到匹配的记录，则尝试按照诊断代码查找
                      if (!existingSummary && diagnosisCode) {
                        existingSummary =
                          await transactionalEntityManager.findOne(
                            SummaryEntity,
                            {
                              where: {
                                diagnosisCode: diagnosisCode,
                              },
                            },
                          );
                      }
                    } catch (error) {
                      this.logger.error('查询诊断信息失败:', error);
                      // 继续执行，尝试创建新诊断
                    }

                    let savedSummary;
                    if (existingSummary) {
                      this.logger.debug(
                        '诊断已存在，更新诊断信息:',
                        existingSummary,
                      );
                      // 更新诊断信息，明确处理空值
                      existingSummary.diagnosisCode =
                        diagnosisCode || existingSummary.diagnosisCode;
                      existingSummary.diagnosisName = diagnosisName;
                      existingSummary.summaryAdvise =
                        data.summary_advise || existingSummary.summaryAdvise;
                      existingSummary.consultAdvise =
                        data.consult_advise || existingSummary.consultAdvise;

                      savedSummary = await transactionalEntityManager.save(
                        SummaryEntity,
                        existingSummary,
                      );
                      this.logger.debug('诊断信息更新成功:', savedSummary);
                    } else {
                      // 创建新诊断
                      const summary = new SummaryEntity();
                      summary.summaryID = uuidv4();
                      summary.diagnosisCode = diagnosisCode || '';
                      summary.diagnosisName = diagnosisName;
                      summary.summaryAdvise = data.summary_advise || '';
                      summary.consultAdvise = data.consult_advise || '';

                      savedSummary = await transactionalEntityManager.save(
                        SummaryEntity,
                        summary,
                      );
                      this.logger.debug('总结信息保存成功:', savedSummary);
                    }

                    // 创建关联关系
                    if (savedSummary && savedSummary.diagnosisName) {
                      this.logger.debug(
                        '创建新关联, ReviewID:',
                        savedReview.reviewId,
                        'SummaryID:',
                        savedSummary.summaryID,
                      );
                      try {
                        const reviewSummary = new ReviewSummaryEntity();
                        reviewSummary.ReviewID = savedReview.reviewId;
                        reviewSummary.SummaryID = savedSummary.summaryID;
                        await transactionalEntityManager.save(
                          ReviewSummaryEntity,
                          reviewSummary,
                        );
                        this.logger.debug('新关联创建成功');
                      } catch (err) {
                        this.logger.error('创建关联失败:', err.message);

                        // 尝试直接SQL插入
                        try {
                          await transactionalEntityManager.query(
                            `INSERT INTO Review_Summary (ReviewID, SummaryID) VALUES (?, ?)`,
                            [savedReview.reviewId, savedSummary.summaryID],
                          );
                          this.logger.debug('使用原生SQL创建关联成功');
                        } catch (sqlError) {
                          this.logger.error(
                            '使用原生SQL创建关联也失败:',
                            sqlError.message,
                          );
                        }
                      }
                    }
                  }
                }
              } else {
                this.logger.debug('没有订单信息，跳过评审关联');
              }
            } catch (error) {
              this.logger.error('处理诊断信息失败:', error);
              throw new Error(`处理诊断信息失败: ${error.message}`);
            }
          }

          // 如果有体检数据，保存到体检记录表
          if (
            data.height ||
            data.weight ||
            data.bmi ||
            data.waist ||
            data.hip ||
            data.systolic_pressure ||
            data.diastolic_pressure
          ) {
            this.logger.debug('保存体检记录');
            try {
              // 处理体检日期
              let examDate = null;
              if (data.exam_date) {
                try {
                  examDate = new Date(data.exam_date);
                } catch (error) {
                  this.logger.error('解析体检日期失败:', error);
                  // 不抛出错误，继续处理
                  examDate = new Date(); // 使用当前日期作为备选
                }
              } else {
                // 如果没有提供体检日期，使用当前日期
                examDate = new Date();
                this.logger.debug('未提供体检日期，使用当前日期');
              }

              // 保存基于Excel提供的订单号的体检记录
              if (data.order_code) {
                await this.savePhysicalExamRecord(
                  transactionalEntityManager,
                  data.customer_id.toString(),
                  data.order_code.toString(),
                  examDate,
                  data,
                );
              }

              // 查找该客户的所有HM开头订单，并为每个订单创建体检记录
              const hmOrders = await transactionalEntityManager.query(
                `
              SELECT Order_Code FROM Orders 
              WHERE UserID = ? AND Order_Code LIKE 'HM%'
              ORDER BY Order_Time DESC
            `,
                [data.customer_id.toString()],
              );

              if (hmOrders && hmOrders.length > 0) {
                for (const order of hmOrders) {
                  if (order.Order_Code !== data.order_code) {
                    await this.savePhysicalExamRecord(
                      transactionalEntityManager,
                      data.customer_id.toString(),
                      order.Order_Code,
                      examDate,
                      data,
                    );
                  }
                }
              }
            } catch (error) {
              // 记录错误但不抛出，这样不影响订单数据的保存
              this.logger.error(
                '保存体检记录失败，但继续执行其他操作:',
                error.message,
              );
            }
          }
        } catch (error) {
          this.logger.error('Error in saveCustomerData transaction:', error);
          throw error;
        }
      },
    );
  }

  // 添加新的辅助方法用于保存体检记录
  private async savePhysicalExamRecord(
    transactionalEntityManager: any,
    customerId: string,
    orderCode: string,
    examDate: Date,
    data: any,
  ): Promise<void> {
    // 检查记录是否已存在
    const records = await transactionalEntityManager.query(
      `
      SELECT * FROM Physical_Exam_Record 
      WHERE customer_id = ? AND order_code = ?
    `,
      [customerId, orderCode],
    );

    // 自动计算BMI
    let bmi = null;
    if (data.height && data.weight) {
      const height = parseFloat(data.height);
      const weight = parseFloat(data.weight);
      if (height > 0 && weight > 0) {
        const heightInMeters = height / 100; // 转换为米
        bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
      }
    }

    if (records && records.length > 0) {
      // 更新已存在的记录
      await transactionalEntityManager.query(
        `
        UPDATE Physical_Exam_Record 
        SET exam_date = ?, height = ?, weight = ?, bmi = ?, waist = ?, hip = ?, 
            systolic_pressure = ?, diastolic_pressure = ?
        WHERE customer_id = ? AND order_code = ?
      `,
        [
          examDate,
          data.height === '' ? null : data.height,
          data.weight === '' ? null : data.weight,
          bmi, // 使用计算的BMI值
          data.waist === '' ? null : data.waist,
          data.hip === '' ? null : data.hip,
          data.systolic_pressure === '' ? null : data.systolic_pressure,
          data.diastolic_pressure === '' ? null : data.diastolic_pressure,
          customerId,
          orderCode,
        ],
      );
    } else {
      // 创建新记录
      await transactionalEntityManager.query(
        `
        INSERT INTO Physical_Exam_Record 
        (customer_id, order_code, exam_date, height, weight, bmi, waist, hip, 
         systolic_pressure, diastolic_pressure)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          customerId,
          orderCode,
          examDate,
          data.height === '' ? null : data.height,
          data.weight === '' ? null : data.weight,
          bmi, // 使用计算的BMI值
          data.waist === '' ? null : data.waist,
          data.hip === '' ? null : data.hip,
          data.systolic_pressure === '' ? null : data.systolic_pressure,
          data.diastolic_pressure === '' ? null : data.diastolic_pressure,
        ],
      );
    }
  }

  /**
   * 更新冲突的客户数据
   * 处理用户选择保留原有数据的情况
   */
  async updateConflictingCustomers(conflicts: any[]): Promise<any> {
    this.logger.debug(
      '开始处理冲突数据，保留原有数据模式，冲突数量:',
      conflicts.length,
    );

    const result = {
      updated: 0,
      skipped: 0,
      errors: [],
    };

    // 对冲突按照优先级排序，确保处理顺序正确
    // 订单号重复 > 身份证号+HM前缀 > 批次内重复
    const sortedConflicts = [...conflicts].sort((a, b) => {
      // 订单号重复优先级最高
      if (a.type === 'existing_order' && b.type !== 'existing_order') return -1;
      if (a.type !== 'existing_order' && b.type === 'existing_order') return 1;

      // 身份证号+HM前缀优先级第二
      if (
        a.type === 'existing_customer_with_hm_order' &&
        b.type !== 'existing_customer_with_hm_order'
      )
        return -1;
      if (
        a.type !== 'existing_customer_with_hm_order' &&
        b.type === 'existing_customer_with_hm_order'
      )
        return 1;

      return 0; // 相同优先级保持原有顺序
    });

    // 记录已处理的身份证号，避免同一客户的不同冲突被重复处理
    const processedCustomerIds = new Set();

    // 按冲突类型分类处理
    for (const conflict of sortedConflicts) {
      try {
        this.logger.debug('处理冲突数据:', {
          type: conflict.type,
          customerId: conflict.new?.customer_id,
          orderCode: conflict.new?.order_code,
        });

        // 如果已经处理过该客户的数据，则跳过（避免重复处理）
        if (processedCustomerIds.has(conflict.new?.customer_id)) {
          this.logger.debug(
            '该客户已处理过其他冲突，跳过:',
            conflict.new?.customer_id,
          );
          result.skipped++;
          continue;
        }

        if (conflict.type === 'existing_order') {
          // 情况3（最高优先级）: 订单号重复
          // 保留原有订单，仅更新客户基本信息（如果订单关联的是同一客户）
          const data = conflict.new;

          // 查找现有订单
          const existingOrder = await this.orderRepository.findOne({
            where: { Order_Code: data.order_code },
          });

          if (existingOrder) {
            // 先检查订单关联的客户
            const existingCustomer = await this.customerRepository.findOne({
              where: { customer_id: existingOrder.UserID },
            });

            if (existingCustomer) {
              // 只有当上传的身份证号与已存在订单的用户ID相同时才更新客户信息
              if (data.customer_id === existingCustomer.customer_id) {
                // 更新客户基本信息
                existingCustomer.name = data.name;
                existingCustomer.phone = data.phone;
                existingCustomer.gender = data.gender;

                // 明确处理生日字段
                if (
                  data.birthday === '' ||
                  data.birthday === null ||
                  data.birthday === undefined
                ) {
                  existingCustomer.birthday = null;
                } else if (data.birthday) {
                  try {
                    existingCustomer.birthday = new Date(data.birthday);
                  } catch (error) {
                    this.logger.error('解析生日日期失败:', error);
                  }
                }

                // 保存更新后的客户信息
                await this.customerRepository.save(existingCustomer);
                this.logger.debug(
                  '情况3(订单号重复)下，客户信息更新成功:',
                  existingCustomer.customer_id,
                );
                result.updated++;
              } else {
                // 身份证号不同，这是不允许更新的情况
                this.logger.warn(
                  '订单号重复，但身份证号不同，无法更新客户信息:',
                  {
                    existingId: existingCustomer.customer_id,
                    newId: data.customer_id,
                  },
                );
                result.skipped++;
              }
            } else {
              // 没有找到关联的客户，奇怪的情况，跳过
              this.logger.warn(
                '找到订单但未找到关联客户，跳过更新:',
                existingOrder.Order_Code,
              );
              result.skipped++;
            }

            // 不创建新订单，保留原有订单号
            this.logger.debug(
              '保留原有订单号，跳过创建新订单:',
              existingOrder.Order_Code,
            );
          } else {
            this.logger.warn('未找到订单记录，跳过更新:', data.order_code);
            result.skipped++;
          }

          // 标记该客户已处理
          processedCustomerIds.add(data.customer_id);
        } else if (conflict.type === 'existing_customer_with_hm_order') {
          // 情况1（次优先级）: 相同身份证号且有HM开头的订单号
          // 只更新客户基本信息，不更新订单
          const data = conflict.new;

          // 查找现有客户
          const existingCustomer = await this.customerRepository.findOne({
            where: { customer_id: data.customer_id },
          });

          if (existingCustomer) {
            // 更新客户信息
            existingCustomer.name = data.name;
            existingCustomer.phone = data.phone;
            existingCustomer.gender = data.gender;

            // 明确处理生日字段
            if (
              data.birthday === '' ||
              data.birthday === null ||
              data.birthday === undefined
            ) {
              existingCustomer.birthday = null;
            } else if (data.birthday) {
              try {
                existingCustomer.birthday = new Date(data.birthday);
              } catch (error) {
                this.logger.error('解析生日日期失败:', error);
              }
            }

            // 保存更新后的客户信息
            await this.customerRepository.save(existingCustomer);
            this.logger.debug(
              '情况1(相同身份证号且有HM订单)下，客户信息更新成功:',
              existingCustomer.customer_id,
            );
            result.updated++;
          } else {
            this.logger.warn('未找到客户记录，跳过更新:', data.customer_id);
            result.skipped++;
          }

          // 标记该客户已处理
          processedCustomerIds.add(data.customer_id);
        } else if (conflict.type === 'duplicate_customer_in_batch') {
          // 批次内相同身份证号重复
          // 与情况1类似，更新客户信息但不创建新订单
          const data = conflict.new;

          // 查找现有客户
          const existingCustomer = await this.customerRepository.findOne({
            where: { customer_id: data.customer_id },
          });

          if (existingCustomer) {
            // 更新客户信息
            existingCustomer.name = data.name;
            existingCustomer.phone = data.phone;
            existingCustomer.gender = data.gender;

            // 明确处理生日字段
            if (
              data.birthday === '' ||
              data.birthday === null ||
              data.birthday === undefined
            ) {
              existingCustomer.birthday = null;
            } else if (data.birthday) {
              try {
                existingCustomer.birthday = new Date(data.birthday);
              } catch (error) {
                this.logger.error('解析生日日期失败:', error);
              }
            }

            // 保存更新后的客户信息
            await this.customerRepository.save(existingCustomer);
            this.logger.debug(
              '批次内重复数据的客户信息更新成功:',
              existingCustomer.customer_id,
            );
            result.updated++;
          } else {
            this.logger.warn(
              '未找到客户记录，跳过批次内重复数据:',
              data.customer_id,
            );
            result.skipped++;
          }

          // 标记该客户已处理
          processedCustomerIds.add(data.customer_id);
        } else {
          // 其他类型的冲突，默认跳过
          this.logger.debug('未知冲突类型，跳过处理:', conflict.type);
          result.skipped++;
        }
      } catch (error) {
        this.logger.error('处理冲突数据时出错:', error);
        result.errors.push({
          conflict: conflict,
          error: error.message,
        });
      }
    }

    this.logger.debug('冲突处理结果:', result);
    return result;
  }

  /**
   * 测试客户表
   */
  async testCustomerTable(): Promise<number> {
    try {
      const count = await this.customerRepository.count();
      this.logger.debug('客户表记录数:', count);

      // 测试表结构
      const tableInfo =
        await this.customerRepository.query('DESCRIBE Customer');
      this.logger.debug('客户表结构:', tableInfo);

      return count;
    } catch (error) {
      this.logger.error('测试客户表失败:', error);
      throw new Error(`测试客户表失败: ${error.message}`);
    }
  }

  /**
   * 测试订单表
   */
  async testOrderTable(): Promise<number> {
    try {
      const count = await this.orderRepository.count();
      this.logger.debug('订单表记录数:', count);

      // 测试表结构
      const tableInfo = await this.orderRepository.query('DESCRIBE Orders');
      this.logger.debug('订单表结构:', tableInfo);

      return count;
    } catch (error) {
      this.logger.error('测试订单表失败:', error);
      throw new Error(`测试订单表失败: ${error.message}`);
    }
  }

  /**
   * 测试体检记录表
   */
  async testExamTable(): Promise<number> {
    try {
      const count = await this.customerRepository.query(
        'SELECT COUNT(*) as count FROM physical_exam_record',
      );
      this.logger.debug('体检记录表记录数:', count[0].count);

      // 测试表结构
      const tableInfo = await this.customerRepository.query(
        'DESCRIBE physical_exam_record',
      );
      this.logger.debug('体检记录表结构:', tableInfo);

      return count[0].count;
    } catch (error) {
      this.logger.error('测试体检记录表失败:', error);
      throw new Error(`测试体检记录表失败: ${error.message}`);
    }
  }

  /**
   * 检查表结构
   */
  async checkTableStructure(tableName: string): Promise<any[]> {
    try {
      // 首先检查表是否存在
      const tableExists = await this.customerRepository.query(
        `
        SELECT COUNT(*) as count FROM information_schema.tables 
        WHERE table_schema = DATABASE() 
        AND table_name = ?
      `,
        [tableName],
      );

      if (tableExists[0].count === 0) {
        throw new Error(`表 ${tableName} 不存在`);
      }

      // 获取表结构
      const tableInfo = await this.customerRepository.query(
        `DESCRIBE ${tableName}`,
      );
      this.logger.debug(`表 ${tableName} 结构:`, tableInfo);

      return tableInfo;
    } catch (error) {
      this.logger.error(`检查表结构失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}
