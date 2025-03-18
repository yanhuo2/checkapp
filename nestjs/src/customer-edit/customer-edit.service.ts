import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerEditService {
  private readonly logger = new Logger(CustomerEditService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async updateCustomer(updateCustomerDto: UpdateCustomerDto) {
    const {
      customerId,
      phone,
      height,
      weight,
      name,
      gender,
      birthday,
      oldCustomerPhone,
      oldCustomeId,
    } = updateCustomerDto;

    try {
      // 确保至少有一个标识符来定位客户
      if (!oldCustomeId && !oldCustomerPhone) {
        throw new Error('必须提供客户ID或手机号');
      }

      // 优化查询逻辑：先尝试使用客户ID查询，如果失败再尝试使用手机号
      let customer = null;
      
      if (oldCustomeId) {
        // 先尝试使用客户ID查询，同时获取手机号
        customer = await this.customerRepository.query(
          `SELECT customer_id, phone FROM Customer WHERE customer_id = ?`,
          [oldCustomeId],
        );
      }
      
      // 如果客户ID查询失败且提供了手机号，则尝试使用手机号查询
      if ((!customer || customer.length === 0) && phone) {
        customer = await this.customerRepository.query(
          `SELECT customer_id, phone FROM Customer WHERE phone = ?`,
          [oldCustomerPhone],
        );
      }

      if (!customer || customer.length === 0) {
        throw new Error('客户不存在');
      }

      // 构建更新字段
      const updates = [];
      const values = [];

      if (phone) {
        updates.push('phone = ?');
        values.push(phone);
      }

      // 添加新字段的更新逻辑
      if (name) {
        updates.push('name = ?');
        values.push(name);
      }

      if (gender) {
        updates.push('gender = ?');
        values.push(gender);
      }

      if (birthday) {
        updates.push('birthday = ?');
        values.push(birthday);
      }

      if (customerId && customer[0].customer_id !== customerId) {
        updates.push('customer_id = ?');
        values.push(customerId);
      }

      console.log(updates, 'updates');
      console.log(values, 'values');

      // 更新客户基本信息
      if (updates.length > 0) {
        // 添加日志输出以便调试
        this.logger.debug(
          `Executing update query: UPDATE Customer SET ${updates.join(', ')} WHERE customer_id = ?`,
        );
        this.logger.debug('Update values:', [
          ...values,
          customer[0].customer_id,
        ]);

        await this.customerRepository.query(
          `UPDATE Customer 
           SET ${updates.join(', ')} 
           WHERE customer_id = ?`,
          [...values, customer[0].customer_id],
        );

        // 如果更新了手机号或客户ID，同时更新其他相关表
        const oldCustomerId = customer[0].customer_id;
        const oldPhone = customer[0].phone;
        const newCustomerId = customerId || oldCustomerId;
        const newPhone = phone || oldPhone;
        
        // 只有当实际有变化时才进行更新
        if ((customerId && oldCustomerId !== newCustomerId) || (phone && oldPhone !== newPhone)) {
          // 更新Checkin_Goal表
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Checkin_Goal SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId]
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Checkin_Goal SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone]
            );
          }
          
          // 更新Checkin_Record表
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Checkin_Record SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId]
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Checkin_Record SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone]
            );
          }
          
          // 更新Diet_Record表 (只有phone)
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Diet_Record SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone]
            );
          }
          
          // 更新Orders表 (只有UserID)
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Orders SET UserID = ? WHERE UserID = ?`,
              [newCustomerId, oldCustomerId]
            );
          }
          
          // 更新Physical_Exam_Record表 (只有customer_id)
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Physical_Exam_Record SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId]
            );
          }
          
          // 更新Weight_Target表
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Weight_Target SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId]
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Weight_Target SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone]
            );
          }
        }

        // 验证更新是否成功
        const updatedCustomer = await this.customerRepository.query(
          `SELECT * FROM Customer WHERE customer_id = ?`,
          [newCustomerId],
        );
        this.logger.debug('Updated customer:', updatedCustomer);
      }

      // 如果有身高和体重，同时更新到最新的体检记录
        // 获取最新的体检记录ID
        const latestRecord = await this.customerRepository.query(
          `SELECT ID FROM Physical_Exam_Record 
           WHERE customer_id = ? 
           ORDER BY exam_date DESC LIMIT 1`,
          [customer[0].customer_id],
        );

        if (latestRecord && latestRecord.length > 0) {
          const recordId = latestRecord[0].ID;
          const physicalUpdates = [];
          const physicalValues = [];

            const heightData = height ? height : 0;
            physicalUpdates.push('height = ?');
            physicalValues.push(heightData);

            const weightData = weight ? weight : 0;
            physicalUpdates.push('weight = ?');
            physicalValues.push(weightData);

            // 只有当身高和体重都有效时才计算和更新 BMI
            if (heightData > 0 && weightData > 0) {
              const heightInMeters = heightData / 100;
              const bmi = Number(
                (weightData / (heightInMeters * heightInMeters)).toFixed(1),
              );
              // 确保 BMI 是有效的数字
              if (!isNaN(bmi) && isFinite(bmi)) {
                physicalUpdates.push('bmi = ?');
                physicalValues.push(bmi);
              } else {
                // 如果 BMI 计算结果无效，设置为 null
                physicalUpdates.push('bmi = ?');
                physicalValues.push(null);
              }
            } else {
              // 如果身高或体重无效，BMI 设置为 null
              physicalUpdates.push('bmi = ?');
              physicalValues.push(null);
            }

          if (physicalUpdates.length > 0) {
            // 添加更新时间字段
            physicalUpdates.push('update_time = NOW()');

            await this.customerRepository.query(
              `UPDATE Physical_Exam_Record 
               SET ${physicalUpdates.join(', ')} 
               WHERE ID = ?`,
              [...physicalValues, recordId],
            );
          }
        } else if (height || weight) {
          // 如果没有体检记录但有身高或体重，创建一个新记录
          const now = new Date();
          now.setHours(now.getHours() + 8); // 转换为北京时间
          const examDate = now.toISOString().replace('T', ' ').slice(0, 19);

          let bmi = null;
          if (height && weight) {
            const heightInMeters = height / 100;
            bmi = Number(
              (weight / (heightInMeters * heightInMeters)).toFixed(1),
            );
          }

          await this.customerRepository.query(
            `INSERT INTO Physical_Exam_Record 
             (customer_id, exam_date, height, weight, bmi, update_time) 
             VALUES (?, ?, ?, ?, ?, NOW())`,
            [
              customer[0].customer_id,
              examDate,
              height || null,
              weight || null,
              bmi,
            ],
          );
        }

      return { customerId: customer[0].customer_id };
    } catch (error) {
      this.logger.error(`Error updating customer: ${error.message}`);
      throw error;
    }
  }
}
