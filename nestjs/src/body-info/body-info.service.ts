import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class BodyInfoService {
  private readonly logger = new Logger(BodyInfoService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  private formatDateTime(date: Date | string): string {
    const d = new Date(date);
    // 转换为北京时间（UTC+8）
    d.setHours(d.getHours() + 8);
    
    return d.toISOString()
      .replace('T', ' ')    // 替换 T 为空格
      .slice(0, 19);       // 只保留到秒
  }

  async getBodyInfo(phone: string) {
    try {
      // 获取基本信息和体检记录
      const query = `
        SELECT 
          c.gender,
          per.ID as id,
          per.height,
          per.weight,
          per.bmi,
          per.exam_date as record_time
        FROM Customer c
        LEFT JOIN Physical_Exam_Record per ON c.customer_id = per.customer_id
        WHERE c.phone = ?
        ORDER BY per.exam_date DESC
      `;

      const results = await this.customerRepository.query(query, [phone]);
      
      if (!results || results.length === 0) {
        return {
          basic_info: {
            gender: null
          },
          body_records: [],
          bmi_reference: {
            underweight: "< 18.5",
            normal: "18.5 - 24.9",
            overweight: "25.0 - 29.9",
            obese: ">= 30.0"
          }
        };
      }

      // 提取基本信息
      const basic_info = {
        gender: results[0].gender === '男' ? 'M' : 'F'
      };

      // 处理体检记录
      const body_records = results
        .filter(record => record.id !== null) // 过滤掉没有体检记录的数据
        .map(record => ({
          id: record.id,
          height: record.height,
          weight: record.weight,
          bmi: record.bmi,
          record_time: this.formatDateTime(record.record_time)
        }));

      return {
        basic_info,
        body_records,
        bmi_reference: {
          underweight: "< 18.5",
          normal: "18.5 - 24.9",
          overweight: "25.0 - 29.9",
          obese: ">= 30.0"
        }
      };
    } catch (error) {
      this.logger.error(`Error getting body info for phone ${phone}:`, error);
      throw error;
    }
  }
} 