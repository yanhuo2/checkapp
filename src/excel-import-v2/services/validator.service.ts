import { Injectable, Logger } from "@nestjs/common";
import { ExcelRowDto } from "../dto/excel-row.dto";
import { ConflictInfo } from "../dto/import-result.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { OrderEntity } from "../../data-sync/entities/order.entity";
import { CustomerEntity } from "../../data-sync/entities/customer.entity";

@Injectable()
export class ValidatorService {
  private readonly logger = new Logger(ValidatorService.name);

  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>
  ) {}

  /**
   * 验证Excel数据格式
   * @param data Excel数据
   * @returns 验证结果
   */
  validateData(data: ExcelRowDto[]): {
    isValid: boolean;
    errors: string[];
    duplicateOrders: ConflictInfo[];
    invalidHMPrefixOrders: ConflictInfo[];
    duplicateCustomersByNamePhone: ConflictInfo[];
  } {
    const errors: string[] = [];
    const duplicateOrders: ConflictInfo[] = [];
    const invalidHMPrefixOrders: ConflictInfo[] = [];
    const duplicateCustomersByNamePhone: ConflictInfo[] = [];
    const orderMap = new Map();
    const customerNamePhoneMap = new Map();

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
            type: "duplicate_order",
            message: `订单号 ${row.order_code} 在文件中重复`,
          });
        } else {
          orderMap.set(row.order_code, row);
        }

        // 检查订单号是否以HM开头（HM前缀是系统保留的）
        if (row.order_code.toString().startsWith("HM")) {
          invalidHMPrefixOrders.push({
            existing: null,
            new: row,
            type: "duplicate_order",
            message: `第${rowNum}行：订单号 ${row.order_code} 不能以"HM"开头，因为"HM"前缀是系统保留的`,
          });
          errors.push(
            `第${rowNum}行：订单号不能以"HM"开头，因为"HM"前缀是系统保留的`
          );
        }
      }

      // 验证性别
      if (row.gender && !["男", "女"].includes(row.gender)) {
        errors.push(`第${rowNum}行：性别必须为"男"或"女"`);
      }

      // 验证日期格式
      const dateFields = {
        birthday: "出生日期",
        order_time: "订单时间",
        exam_date: "体检日期",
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
        height: { name: "身高", min: 50, max: 250 },
        weight: { name: "体重", min: 0, max: 400 },
        bust: { name: "胸围", min: 40, max: 200 },
        waist: { name: "腰围", min: 40, max: 200 },
        hip: { name: "臀围", min: 40, max: 200 },
        systolic_pressure: { name: "收缩压", min: 60, max: 250 },
        diastolic_pressure: { name: "舒张压", min: 30, max: 150 },
      };

      Object.entries(numericFields).forEach(([field, config]) => {
        if (
          row[field] !== null &&
          row[field] !== undefined &&
          row[field] !== ""
        ) {
          const value = parseFloat(row[field]);
          if (isNaN(value)) {
            errors.push(`第${rowNum}行：${config.name}必须为数字`);
          } else if (value < config.min || value > config.max) {
            errors.push(
              `第${rowNum}行：${config.name}超出合理范围(${config.min}-${config.max})`
            );
          }
        }
      });

      // 验证必填字段
      const requiredFields = {
        name: "姓名",
        phone: "电话",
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

      // 检查姓名+电话号码重复
      if (row.name && row.phone) {
        const namePhoneKey = `${row.name.trim()}_${row.phone.trim()}`;
        if (customerNamePhoneMap.has(namePhoneKey)) {
          const existingRow = customerNamePhoneMap.get(namePhoneKey);
          duplicateCustomersByNamePhone.push({
            existing: existingRow,
            new: row,
            type: "duplicate_customer_by_name_phone",
            message: `第${rowNum}行：姓名"${row.name}"和电话号码"${row.phone}"的组合在文件中重复`,
          });
        } else {
          customerNamePhoneMap.set(namePhoneKey, row);
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      duplicateOrders,
      invalidHMPrefixOrders,
      duplicateCustomersByNamePhone,
    };
  }

  /**
   * 验证手机号格式
   * @param phone 手机号
   * @returns 是否有效
   */
  private validatePhoneNumber(phone: string): boolean {
    if (!phone) return false;
    // 只验证11位数字
    return /^\d{11}$/.test(phone.toString());
  }
}
