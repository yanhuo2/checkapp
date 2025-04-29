import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { WeightTarget } from './entities/weight-target.entity';

@Injectable()
export class BodyInfoService {
  private readonly logger = new Logger(BodyInfoService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(WeightTarget)
    private readonly weightTargetRepository: Repository<WeightTarget>,
  ) {}

  private formatDateTime(date: Date | string): string {
    const d = new Date(date);
    // 转换为北京时间（UTC+8）
    d.setHours(d.getHours() + 8);

    return d
      .toISOString()
      .replace('T', ' ') // 替换 T 为空格
      .slice(0, 19); // 只保留到秒
  }

  async submitBodyInfo(data: {
    phone: string;
    height?: number;
    weight?: number;
    waist?: number;
    hip?: number;
    systolic_pressure?: number;
    diastolic_pressure?: number;
    gender?: 'M' | 'F';
    record_time?: string;
  }) {
    try {
      // 1. 获取客户信息
      const customerQuery = `
        SELECT c.ID as customer_id, c.gender 
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
      `;
      const customer = await this.customerRepository.query(
        customerQuery,
        [data.phone],
      );

      if (customer.length === 0) {
        throw new Error('Customer not found');
      }

      const customerId = customer[0].customer_id;

      // 如果提供了性别且与现有性别不同，则更新性别
      if (
        data.gender &&
        ((data.gender === 'M' && customer[0].gender !== '男') ||
          (data.gender === 'F' && customer[0].gender !== '女'))
      ) {
        await this.customerRepository.query(
          'UPDATE Customer SET gender = ? WHERE ID = ?',
          [data.gender === 'M' ? '男' : '女', customerId],
        );
      }

      // 使用传入的时间或当前时间
      const recordTime = data.record_time || this.formatDateTime(new Date());

      // 2. 检查是否已存在相同时间的记录
      const existingRecord = await this.customerRepository.query(
        'SELECT ID FROM Physical_Exam_Record WHERE Customer_ID = ? AND exam_date = ?',
        [customerId, recordTime],
      );

      // 3. 计算 BMI（如果提供了身高和体重）
      let bmi = null;
      if (data.height && data.weight) {
        const heightInMeters = data.height / 100; // 转换为米
        bmi = Number(
          (data.weight / (heightInMeters * heightInMeters)).toFixed(1),
        );
      }

      let result;
      if (existingRecord.length > 0) {
        // 更新已存在的记录
        await this.customerRepository.query(
          `UPDATE Physical_Exam_Record 
           SET height = ?, weight = ?, bmi = ?, waist = ?, hip = ?, 
               systolic_pressure = ?, diastolic_pressure = ?
           WHERE ID = ?`,
          [
            data.height || null,
            data.weight || null,
            bmi,
            data.waist || null,
            data.hip || null,
            data.systolic_pressure || null,
            data.diastolic_pressure || null,
            existingRecord[0].ID,
          ],
        );
        result = { insertId: existingRecord[0].ID };
      } else {
        // 插入新记录
        result = await this.customerRepository.query(
          `INSERT INTO Physical_Exam_Record 
           (Customer_ID, exam_date, height, weight, bmi, waist, hip, 
            systolic_pressure, diastolic_pressure) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            customerId,
            recordTime,
            data.height || null,
            data.weight || null,
            bmi,
            data.waist || null,
            data.hip || null,
            data.systolic_pressure || null,
            data.diastolic_pressure || null,
          ],
        );
      }

      return {
        code: 200,
        message: existingRecord.length > 0 ? '更新成功' : '提交成功',
        data: {
          record_id: result.insertId,
        },
      };
    } catch (error) {
      this.logger.error(`Error submitting body info: ${error.message}`);
      throw error;
    }
  }

  async submitWeightTarget(data: {
    phone: string;
    target_weight: number;
    target_date: string;
  }): Promise<any> {
    try {
      // 1. 验证客户是否存在
      const customerQuery = `
        SELECT c.ID as customer_id
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
      `;
      const customer = await this.customerRepository.query(
        customerQuery,
        [data.phone],
      );

      if (!customer || customer.length === 0) {
        throw new Error('Customer not found');
      }

      const customerId = Number(customer[0].customer_id);

      // 2. 检查是否已存在目标记录
      const existingTarget = await this.weightTargetRepository.findOne({
        where: { customer_id: String(customerId) },
      });

      if (existingTarget) {
        // 更新现有记录
        await this.weightTargetRepository.update(
          { id: existingTarget.id },
          {
            target_weight: data.target_weight,
            target_date: new Date(data.target_date),
          },
        );
      } else {
        // 创建新记录
        await this.weightTargetRepository.save({
          phone: data.phone,
          customer_id: String(customerId),
          target_weight: data.target_weight,
          target_date: new Date(data.target_date),
        });
      }

      return {
        code: 200,
        message: existingTarget ? '更新成功' : '提交成功',
        data: {
          target_weight: data.target_weight,
          target_date: data.target_date,
        },
      };
    } catch (error) {
      this.logger.error(`Error submitting weight target: ${error.message}`);
      throw error;
    }
  }

  async getBodyInfo(phone: string): Promise<any> {
    try {
      // 获取基本信息和体检记录
      const query = `
        SELECT 
          c.gender,
          per.ID as id,
          per.height,
          per.weight,
          per.bmi,
          per.waist,
          per.hip,
          per.systolic_pressure,
          per.diastolic_pressure,
          per.exam_date as record_time,
          wt.target_weight,
          wt.target_date
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Physical_Exam_Record per ON c.ID = per.Customer_ID
        LEFT JOIN Weight_Target wt ON c.ID = wt.Customer_ID
        WHERE cp.Phone = ?
        ORDER BY per.exam_date DESC
      `;

      const results = await this.customerRepository.query(query, [phone]);

      if (!results || results.length === 0) {
        return {
          basic_info: {
            gender: null,
          },
          body_records: [],
          weight_target: null,
          bmi_reference: {
            underweight: '< 18.5',
            normal: '18.5 - 24.9',
            overweight: '25.0 - 29.9',
            obese: '>= 30.0',
          },
        };
      }

      // 提取基本信息
      const basic_info = {
        gender: results[0].gender === '男' ? 'M' : 'F',
      };

      // 处理体检记录
      const body_records = results
        .filter((record) => record.id !== null)
        .map((record) => ({
          id: record.id,
          height: record.height,
          weight: record.weight,
          bmi: record.bmi,
          waist: record.waist,
          hip: record.hip,
          systolic_pressure: record.systolic_pressure,
          diastolic_pressure: record.diastolic_pressure,
          record_time: this.formatDateTime(record.record_time),
        }));

      // 计算标准体重范围
      let standardWeightRange = null;
      if (results[0].height) {
        const heightInMeters = results[0].height / 100;
        const minWeight = +(18.5 * heightInMeters * heightInMeters).toFixed(1);
        const maxWeight = +(24.9 * heightInMeters * heightInMeters).toFixed(1);
        standardWeightRange = `${minWeight}-${maxWeight}`;
      }

      // 提取目标体重信息
      const weight_target = results[0].target_weight
        ? {
            target_weight: results[0].target_weight,
            target_date: this.formatDateTime(results[0].target_date).split(
              ' ',
            )[0],
            standard_weight_range: standardWeightRange,
          }
        : null;

      return {
        basic_info,
        body_records,
        weight_target,
        bmi_reference: {
          underweight: '< 18.5',
          normal: '18.5 - 24.9',
          overweight: '25.0 - 29.9',
          obese: '>= 30.0',
        },
      };
    } catch (error) {
      this.logger.error(`Error getting body info: ${error.message}`);
      throw error;
    }
  }
}
