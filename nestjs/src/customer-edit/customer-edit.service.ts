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
      id,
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
      // 验证输入数据
      this.logger.debug('开始验证客户信息更新数据');
      
      // 验证手机号（如果提供）
      if (phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
          throw new Error('手机号格式不正确，请输入有效的11位手机号码');
        }
      }
      
      // 验证身份证号（如果提供）
      if (customerId) {
        const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
        if (!idCardRegex.test(customerId)) {
          throw new Error('身份证号格式不正确，请输入有效的15位或18位身份证号');
        }
      }
      
      // 验证身高（如果提供）
      if (height !== undefined && height !== null) {
        if (isNaN(height) || height < 50 || height > 250) {
          throw new Error('身高必须在50-250cm之间');
        }
      }
      
      // 验证体重（如果提供）
      if (weight !== undefined && weight !== null) {
        if (isNaN(weight) || weight < 20 || weight > 300) {
          throw new Error('体重必须在20-300kg之间');
        }
      }
      
      // 验证性别（如果提供）
      if (gender && !['男', '女'].includes(gender)) {
        throw new Error('性别必须为"男"或"女"');
      }
      
      // 验证姓名（如果提供）
      if (name && (name.trim().length < 2 || name.trim().length > 20)) {
        throw new Error('姓名长度必须在2-20个字符之间');
      }
      
      // 验证生日（如果提供）
      if (birthday) {
        const birthdayDate = new Date(birthday);
        const today = new Date();
        if (isNaN(birthdayDate.getTime()) || birthdayDate > today) {
          throw new Error('生日日期无效或大于当前日期');
        }
      }
      
      this.logger.debug('客户信息更新数据验证通过');
      
      let customer = null;
      
      if (id) {
        customer = await this.customerRepository.query(
          `SELECT c.ID, c.Customer_Number, cp.Phone 
           FROM Customer c
           LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
           WHERE c.ID = ?`,
          [id],
        );
        
        this.logger.debug(`查询客户(ID=${id})结果:`, customer);
      } else {
        if (!oldCustomeId && !oldCustomerPhone) {
          throw new Error('必须提供客户ID或手机号');
        }
        
        if (oldCustomeId) {
          customer = await this.customerRepository.query(
            `SELECT c.ID, c.Customer_Number, cp.Phone 
             FROM Customer c
             LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
             WHERE c.Customer_Number = ?`,
            [oldCustomeId],
          );
        }
        
        if ((!customer || customer.length === 0) && oldCustomerPhone) {
          customer = await this.customerRepository.query(
            `SELECT c.ID, c.Customer_Number, cp.Phone 
             FROM Customer c
             LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
             WHERE cp.Phone = ?`,
            [oldCustomerPhone],
          );
        }
      }

      if (!customer || customer.length === 0) {
        throw new Error('客户不存在');
      }

      const updates = [];
      const values = [];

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

      if (customerId && customer[0].Customer_Number !== customerId) {
        updates.push('Customer_Number = ?');
        values.push(customerId);
      }

      console.log(updates, 'updates');
      console.log(values, 'values');

      if (updates.length > 0) {
        this.logger.debug(
          `Executing update query: UPDATE Customer SET ${updates.join(', ')} WHERE ID = ?`,
        );
        this.logger.debug('Update values:', [...values, customer[0].ID]);

        await this.customerRepository.query(
          `UPDATE Customer 
           SET ${updates.join(', ')} 
           WHERE ID = ?`,
          [...values, customer[0].ID],
        );

        const oldCustomerId = customer[0].Customer_Number;
        const oldPhone = customer[0].Phone;
        const newCustomerId = customerId || oldCustomerId;
        const newPhone = phone || oldPhone;

        if (phone && phone !== oldPhone) {
          const phoneRecord = await this.customerRepository.query(
            `SELECT ID FROM Customer_Phone WHERE Customer_ID = ?`,
            [customer[0].ID]
          );
          
          if (phoneRecord && phoneRecord.length > 0) {
            await this.customerRepository.query(
              `UPDATE Customer_Phone SET Phone = ? WHERE Customer_ID = ?`,
              [newPhone, customer[0].ID]
            );
          } else {
            await this.customerRepository.query(
              `INSERT INTO Customer_Phone (Customer_ID, Phone) VALUES (?, ?)`,
              [customer[0].ID, newPhone]
            );
          }
        }

        if (
          (customerId && oldCustomerId !== newCustomerId) ||
          (phone && oldPhone !== newPhone)
        ) {
          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Checkin_Goal SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId],
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Checkin_Goal SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone],
            );
          }

          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Checkin_Record SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId],
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Checkin_Record SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone],
            );
          }

          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Diet_Record SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone],
            );
          }

          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Orders SET Customer_ID = ? WHERE Customer_ID = ?`,
              [newCustomerId, oldCustomerId],
            );
          }

          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Physical_Exam_Record SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId],
            );
          }

          if (customerId && oldCustomerId !== newCustomerId) {
            await this.customerRepository.query(
              `UPDATE Weight_Target SET customer_id = ? WHERE customer_id = ?`,
              [newCustomerId, oldCustomerId],
            );
          }
          if (phone && oldPhone !== newPhone) {
            await this.customerRepository.query(
              `UPDATE Weight_Target SET phone = ? WHERE phone = ?`,
              [newPhone, oldPhone],
            );
          }
        }

        const updatedCustomer = await this.customerRepository.query(
          `SELECT c.*, cp.Phone 
           FROM Customer c
           LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
           WHERE c.ID = ?`,
          [customer[0].ID],
        );
        this.logger.debug('Updated customer:', updatedCustomer);
        
        return { ...updatedCustomer[0] };
      }

      const latestRecord = await this.customerRepository.query(
        `SELECT ID FROM Physical_Exam_Record 
           WHERE customer_id = ? 
           ORDER BY exam_date DESC LIMIT 1`,
        [customer[0].Customer_Number],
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

        if (heightData > 0 && weightData > 0) {
          const heightInMeters = heightData / 100;
          const bmi = Number(
            (weightData / (heightInMeters * heightInMeters)).toFixed(1),
          );
          if (!isNaN(bmi) && isFinite(bmi)) {
            physicalUpdates.push('bmi = ?');
            physicalValues.push(bmi);
          } else {
            physicalUpdates.push('bmi = ?');
            physicalValues.push(null);
          }
        } else {
          physicalUpdates.push('bmi = ?');
          physicalValues.push(null);
        }

        if (physicalUpdates.length > 0) {
          physicalUpdates.push('update_time = NOW()');

          await this.customerRepository.query(
            `UPDATE Physical_Exam_Record 
               SET ${physicalUpdates.join(', ')} 
               WHERE ID = ?`,
            [...physicalValues, recordId],
          );
        }
      } else if (height || weight) {
        const now = new Date();
        now.setHours(now.getHours() + 8);
        const examDate = now.toISOString().replace('T', ' ').slice(0, 19);

        let bmi = null;
        if (height && weight) {
          const heightInMeters = height / 100;
          bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
        }

        await this.customerRepository.query(
          `INSERT INTO Physical_Exam_Record 
             (customer_id, exam_date, height, weight, bmi, update_time) 
             VALUES (?, ?, ?, ?, ?, NOW())`,
          [
            customer[0].Customer_Number,
            examDate,
            height || null,
            weight || null,
            bmi,
          ],
        );
      }

      return { customerId: customer[0].Customer_Number };
    } catch (error) {
      this.logger.error(`Error updating customer: ${error.message}`);
      throw error;
    }
  }
}
