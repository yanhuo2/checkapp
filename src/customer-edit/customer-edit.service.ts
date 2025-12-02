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
      marital_status,
      email,
      address,
      occupation,
      blood_type,
      insurance_type,
      emergency_contact,
      emergency_phone,
    } = updateCustomerDto;

    try {
      // 验证输入数据
      this.logger.debug('开始验证客户信息更新数据');
      
      // 验证手机号（如果提供，支持手机号和座机号）
      if (phone) {
        const mobilePattern = /^1[3-9]\d{9}$/;
        const landlinePattern = /^0\d{2,3}-?\d{7,8}$/;
        if (!mobilePattern.test(phone) && !landlinePattern.test(phone)) {
          throw new Error('电话号码格式不正确，请输入有效的11位手机号码或座机号码');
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
      
      // 验证婚姻状况（如果提供）
      if (
        marital_status &&
        !['未婚', '已婚', '离异', '丧偶'].includes(marital_status)
      ) {
        throw new Error('婚姻状况必须为"未婚"、"已婚"、"离异"或"丧偶"');
      }
      
      // 验证电子邮箱（如果提供）
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          throw new Error('电子邮箱格式不正确');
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
      
      // 添加新字段的更新
      if (marital_status) {
        // 将婚姻状况字符串转换为数值
        const maritalStatusMap: { [key: string]: number } = {
          '未婚': 1,
          '已婚': 2,
          '离异': 3,
          '丧偶': 4
        };
        
        updates.push('marital_status = ?');
        values.push(maritalStatusMap[marital_status] || 0);
      }
      
      if (email) {
        updates.push('email = ?');
        values.push(email);
      }
      
      if (address) {
        updates.push('address = ?');
        values.push(address);
      }
      
      if (occupation) {
        updates.push('occupation = ?');
        values.push(occupation);
      }
      
      if (blood_type) {
        updates.push('blood_type = ?');
        values.push(blood_type);
      }
      
      if (insurance_type !== undefined && insurance_type !== null) {
        updates.push('insurance_type = ?');
        values.push(insurance_type);
      }
      
      if (emergency_contact) {
        updates.push('emergency_contact = ?');
        values.push(emergency_contact);
      }
      
      if (emergency_phone) {
        updates.push('emergency_phone = ?');
        values.push(emergency_phone);
      }

      // 优化身高和体重的更新逻辑
      if (height !== undefined || weight !== undefined) {
        // 获取最新的体检记录
        const examRecord = await this.customerRepository.query(
          `SELECT ID, height, weight, Order_ID FROM Physical_Exam_Record WHERE Customer_ID = ? ORDER BY exam_date DESC LIMIT 1`,
          [customer[0].ID],
        );
        
        this.logger.debug(`查询体检记录结果: ${JSON.stringify(examRecord)}`);
        
        if (examRecord && examRecord.length > 0) {
          // 如果有现有记录，更新它
          const heightValue = height !== undefined ? height : examRecord[0].height;
          const weightValue = weight !== undefined ? weight : examRecord[0].weight;
          
          this.logger.debug(`更新体检记录: ID=${examRecord[0].ID}, 身高=${heightValue}, 体重=${weightValue}`);
          
          await this.customerRepository.query(
            `UPDATE Physical_Exam_Record SET height = ?, weight = ? WHERE ID = ?`,
            [heightValue, weightValue, examRecord[0].ID],
          );
          
          // 验证更新是否成功
          const updatedRecord = await this.customerRepository.query(
            `SELECT ID, height, weight FROM Physical_Exam_Record WHERE ID = ?`,
            [examRecord[0].ID],
          );
          this.logger.debug(`更新后的体检记录: ${JSON.stringify(updatedRecord)}`);
        } else {
          // 如果没有记录，创建一条新记录
          this.logger.debug(`创建新体检记录: 客户ID=${customer[0].ID}, 身高=${height || null}, 体重=${weight || null}`);
          
          // 创建新记录时不需要Order_ID
          const result = await this.customerRepository.query(
            `INSERT INTO Physical_Exam_Record (Customer_ID, height, weight, exam_date) VALUES (?, ?, ?, NOW())`,
            [customer[0].ID, height || null, weight || null],
          );
          
          // 验证插入是否成功
          const insertedId = result.insertId;
          this.logger.debug(`新插入的记录ID: ${insertedId}`);
          
          if (insertedId) {
            const newRecord = await this.customerRepository.query(
              `SELECT ID, height, weight FROM Physical_Exam_Record WHERE ID = ?`,
              [insertedId],
            );
            this.logger.debug(`新创建的体检记录: ${JSON.stringify(newRecord)}`);
          }
        }
      }

      this.logger.debug(
        `Executing update query: UPDATE Customer SET ${updates.join(', ')} WHERE ID = ?`,
      );
      this.logger.debug('Update values:', [...values, customer[0].ID]);

      if (updates.length > 0) {
        await this.customerRepository.query(
          `UPDATE Customer 
           SET ${updates.join(', ')} 
           WHERE ID = ?`,
          [...values, customer[0].ID],
        );
      }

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

      // 获取更新后的客户信息
      const updatedCustomer = await this.customerRepository.query(
        `SELECT c.ID, c.name, c.gender, c.Customer_Number, cp.Phone, 
                (SELECT height FROM Physical_Exam_Record WHERE Customer_ID = c.ID ORDER BY exam_date DESC LIMIT 1) as height,
                (SELECT weight FROM Physical_Exam_Record WHERE Customer_ID = c.ID ORDER BY exam_date DESC LIMIT 1) as weight,
                c.birthday, c.marital_status, c.email, c.address
         FROM Customer c
         LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE c.ID = ?`,
        [customer[0].ID],
      );

      return updatedCustomer[0];
    } catch (error) {
      this.logger.error(`Error updating customer: ${error.message}`);
      throw error;
    }
  }
}
