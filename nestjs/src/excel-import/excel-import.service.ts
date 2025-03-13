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
      { header: '订单号*', key: 'order_code', width: 20 },
      { header: '订单时间*', key: 'order_time', width: 20 },
      { header: '订单类型', key: 'order_type', width: 15 },
      { header: '团检组ID', key: 'check_group_id', width: 20 },
      { header: '团检组名称', key: 'check_group_name', width: 20 },
      { header: '体检日期*', key: 'exam_date', width: 15 },
      { header: '身高(cm)', key: 'height', width: 15 },
      { header: '体重(kg)', key: 'weight', width: 15 },
      { header: 'BMI', key: 'bmi', width: 10 },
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
    const requiredColumns = ['A', 'B', 'C', 'D', 'F', 'G', 'K'];
    requiredColumns.forEach(col => {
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
      order_code: 'ORD20230101001',
      order_time: new Date('2023-01-01T09:00:00'),
      order_type: '个检',
      check_group_id: '',
      check_group_name: '',
      exam_date: new Date('2023-01-02T10:00:00'),
      height: 175,
      weight: 70,
      bmi: 22.9,
      waist: 80,
      hip: 90,
      systolic_pressure: 120,
      diastolic_pressure: 80,
      diagnosis_code: 'A01',
      diagnosis_name: '高血压',
      summary_advise: '建议定期监测血压，保持健康生活方式',
      consult_advise: '建议低盐饮食，适量运动，避免熬夜'
    });
    
    // 保存到临时文件
    const tempFilePath = path.join(os.tmpdir(), `excel-template-${uuidv4()}.xlsx`);
    await workbook.xlsx.writeFile(tempFilePath);
    
    return tempFilePath;
  }

  /**
   * 验证Excel数据格式
   * @returns {Object} 包含验证结果和错误信息
   */
  private validateExcelData(data: any[]): { isValid: boolean; errors: string[]; duplicateOrders: any[] } {
    const errors: string[] = [];
    const duplicateOrders: any[] = [];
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
            message: `订单号 ${row.order_code} 在文件中重复`
          });
        } else {
          orderMap.set(row.order_code, row);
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
        exam_date: '体检日期'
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
        weight: { name: '体重', min: 20, max: 200 },
        waist: { name: '腰围', min: 40, max: 200 },
        hip: { name: '臀围', min: 40, max: 200 },
        systolic_pressure: { name: '收缩压', min: 60, max: 250 },
        diastolic_pressure: { name: '舒张压', min: 30, max: 150 }
      };

      Object.entries(numericFields).forEach(([field, config]) => {
        if (row[field] !== null && row[field] !== undefined && row[field] !== '') {
          const value = parseFloat(row[field]);
          if (isNaN(value)) {
            errors.push(`第${rowNum}行：${config.name}必须为数字`);
          } else if (value < config.min || value > config.max) {
            errors.push(`第${rowNum}行：${config.name}超出合理范围(${config.min}-${config.max})`);
          }
        }
      });

      // 验证必填字段
      const requiredFields = {
        customer_id: '身份证号',
        name: '姓名',
        phone: '电话',
        gender: '性别',
        order_code: '订单号',
        order_time: '订单时间',
        exam_date: '体检日期'
      };

      Object.entries(requiredFields).forEach(([field, fieldName]) => {
        if (!row[field]) {
          errors.push(`第${rowNum}行：${fieldName}为必填项`);
        }
      });

      // 验证手机号格式
      if (row.phone && !/^1[3-9]\d{9}$/.test(row.phone)) {
        errors.push(`第${rowNum}行：手机号格式不正确`);
      }

      // 验证身份证号格式
      if (row.customer_id && !/^\d{17}[\dXx]$/.test(row.customer_id)) {
        errors.push(`第${rowNum}行：身份证号格式不正确`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      duplicateOrders
    };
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
            validationErrors: ['Excel文件格式错误：没有找到工作表']
          }
        };
      }

      const data = [];
      
      // 中文表头到英文字段的映射
      const headerMapping = {
        '身份证号': 'customer_id',
        '姓名': 'name',
        '电话': 'phone',
        '性别': 'gender',
        '出生日期': 'birthday',
        '订单号': 'order_code',
        '订单时间': 'order_time',
        '订单类型': 'order_type',
        '团检组ID': 'check_group_id',
        '团检组名称': 'check_group_name',
        '体检日期': 'exam_date',
        '身高(cm)': 'height',
        '体重(kg)': 'weight',
        'BMI': 'bmi',
        '腰围(cm)': 'waist',
        '臀围(cm)': 'hip',
        '收缩压(mmHg)': 'systolic_pressure',
        '舒张压(mmHg)': 'diastolic_pressure',
        '诊断代码': 'diagnosis_code',
        '诊断名称': 'diagnosis_name',
        '总结建议': 'summary_advise',
        '咨询建议': 'consult_advise'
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
            validationErrors: ['Excel文件格式错误：没有找到有效的表头']
          }
        };
      }
      
      // 读取数据行
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) { // 跳过表头
          const rowData = {};
          row.eachCell((cell, colNumber) => {
            const header = headers[colNumber - 1];
            let value = cell.value;
            
            // 处理日期类型
            if (value && value.toISOString) {
              value = value.toISOString().split('T')[0]; // 转换为 YYYY-MM-DD 格式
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
            validationErrors: ['Excel文件中没有找到有效的数据行']
          }
        };
      }

      // 验证数据格式
      const validationResult = this.validateExcelData(data);
      
      // 如果有重复订单号，返回到前端
      if (validationResult.duplicateOrders.length > 0) {
        return {
          code: 200,
          message: '成功解析Excel文件，但存在重复订单号',
          data: {
            total: data.length,
            preview: data,
            validationErrors: [],
            conflicts: validationResult.duplicateOrders
          }
        };
      }

      // 如果有其他验证错误
      if (!validationResult.isValid) {
        return {
          code: 400,
          message: '数据格式验证失败',
          data: {
            validationErrors: validationResult.errors
          }
        };
      }

      const response = {
        code: 200,
        message: '成功解析Excel文件',
        data: {
          total: data.length,
          preview: data,
          validationErrors: [],
          conflicts: []
        }
      };

      this.logger.debug('返回的响应:', response);
      return response;

    } catch (error) {
      this.logger.error('解析Excel文件失败', error);
      return {
        code: 500,
        message: '解析Excel文件失败: ' + error.message,
        data: {
          validationErrors: [error.message]
        }
      };
    }
  }

  /**
   * 导入Excel数据到数据库
   */
  async importExcelData(data: any[]): Promise<any> {
    const result = {
      success: 0,
      failed: 0,
      conflicts: [],
      errors: []
    };
    
    // 检查必填字段
    const requiredFields = ['customer_id', 'name', 'phone', 'gender', 'order_code', 'order_time', 'exam_date'];
    
    // 获取所有身份证号，用于检查冲突
    const customerIds = data.map(item => item.customer_id);
    const existingCustomers = await this.customerRepository.find({
      where: { customer_id: In(customerIds) }
    });
    
    const existingCustomerMap = new Map();
    existingCustomers.forEach(customer => {
      existingCustomerMap.set(customer.customer_id, customer);
    });

    // 检查订单号重复
    const orderMap = new Map();
    data.forEach(item => {
      if (orderMap.has(item.order_code)) {
        result.conflicts.push({
          existing: orderMap.get(item.order_code),
          new: item,
          type: 'duplicate_order',
          message: `订单号 ${item.order_code} 在文件中重复`
        });
      } else {
        orderMap.set(item.order_code, item);
      }
    });
    
    // 如果有重复订单号，直接返回
    if (result.conflicts.length > 0) {
      return result;
    }
    
    // 处理每条数据
    for (const item of data) {
      try {
        // 验证必填字段
        const missingFields = requiredFields.filter(field => !item[field]);
        if (missingFields.length > 0) {
          result.errors.push({
            data: item,
            error: `缺少必填字段: ${missingFields.join(', ')}`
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
            (existingCustomer.birthday && item.birthday && 
             new Date(existingCustomer.birthday).toISOString() !== new Date(item.birthday).toISOString())
          ) {
            result.conflicts.push({
              existing: existingCustomer,
              new: item
            });
            continue;
          }
        }
        
        // 如果没有冲突，直接导入数据
        await this.saveCustomerData(item);
        result.success++;
      } catch (error) {
        this.logger.error(`导入数据失败: ${error.message}`, error.stack);
        result.errors.push({
          data: item,
          error: error.message
        });
        result.failed++;
      }
    }
    
    return result;
  }

  /**
   * 保存客户数据到数据库
   */
  private async saveCustomerData(data: any): Promise<void> {
    // 1. 保存客户信息
    const customer = new CustomerEntity();
    customer.customer_id = data.customer_id;
    customer.name = data.name;
    customer.phone = data.phone;
    customer.gender = data.gender;
    if (data.birthday) {
      customer.birthday = new Date(data.birthday);
    }
    
    await this.customerRepository.save(customer);
    
    // 2. 保存订单信息
    const order = new OrderEntity();
    order.OrderID = uuidv4(); // 生成唯一ID
    order.UserID = data.customer_id;
    order.Order_Code = data.order_code;
    order.Order_Time = new Date(data.order_time);
    
    const savedOrder = await this.orderRepository.save(order);
    
    // 3. 保存体检记录
    if (data.height || data.weight || data.bmi || data.waist || data.hip || 
        data.systolic_pressure || data.diastolic_pressure) {
      // 使用原生SQL插入体检记录，因为Physical_Exam_Record不是实体
      await this.customerRepository.query(`
        INSERT INTO Physical_Exam_Record 
        (customer_id, order_code, exam_date, height, weight, bmi, waist, hip, systolic_pressure, diastolic_pressure)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        data.customer_id,
        data.order_code,
        new Date(data.exam_date),
        data.height || null,
        data.weight || null,
        data.bmi || null,
        data.waist || null,
        data.hip || null,
        data.systolic_pressure || null,
        data.diastolic_pressure || null
      ]);
    }
    
    // 4. 如果有诊断信息，保存诊断和总结
    if (data.diagnosis_code && data.diagnosis_name) {
      // 创建总结
      const summary = new SummaryEntity();
      summary.summaryID = uuidv4();
      summary.diagnosisCode = data.diagnosis_code;
      summary.diagnosisName = data.diagnosis_name;
      summary.summaryAdvise = data.summary_advise || '';
      summary.consultAdvise = data.consult_advise || '';
      
      await this.summaryRepository.save(summary);
      
      // 创建评审
      const review = new ReviewEntity();
      review.reviewId = uuidv4();
      review.OrderID = savedOrder.ID; // 使用数字类型的ID
      review.ReportURL = '';
      
      const savedReview = await this.reviewRepository.save(review);
      
      // 创建评审总结关联
      const reviewSummary = new ReviewSummaryEntity();
      reviewSummary.ReviewID = savedReview.ID; // 使用数字类型的ID
      reviewSummary.SummaryID = summary.summaryID;
      
      await this.reviewSummaryRepository.save(reviewSummary);
    }
  }

  /**
   * 更新冲突的客户数据
   */
  async updateConflictingCustomers(conflicts: any[]): Promise<any> {
    const result = {
      updated: 0,
      failed: 0,
      errors: []
    };
    
    for (const conflict of conflicts) {
      try {
        // 更新客户信息
        const customer = await this.customerRepository.findOne({
          where: { customer_id: conflict.new.customer_id }
        });
        
        if (customer) {
          customer.name = conflict.new.name;
          customer.phone = conflict.new.phone;
          customer.gender = conflict.new.gender;
          if (conflict.new.birthday) {
            customer.birthday = new Date(conflict.new.birthday);
          }
          
          await this.customerRepository.save(customer);
          
          // 保存其他相关数据
          await this.saveCustomerData(conflict.new);
          
          result.updated++;
        }
      } catch (error) {
        this.logger.error(`更新冲突数据失败: ${error.message}`, error.stack);
        result.errors.push({
          conflict,
          error: error.message
        });
        result.failed++;
      }
    }
    
    return result;
  }
} 