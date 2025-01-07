import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
  ) {}

  async create(checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    console.log('Creating CheckinGoal with data:', checkinGoal);

    // 验证数据
    if (!checkinGoal.phone) {
      throw new Error('Phone field is required');
    }
    if (!checkinGoal.checkinType) {
      throw new Error('Checkin_Type field is required');
    }
    if (!checkinGoal.quantity) {
      throw new Error('Quantity field is required');
    }
    if (!checkinGoal.unit) {
      throw new Error('Unit field is required');
    }
    if (!checkinGoal.interval) {
      throw new Error('Interval field is required');
    }

    // 检查 Customer 表中是否存在唯一的 phone 记录
    const customer = await this.checkinGoalRepository.manager.findOne(Customer, {
      where: { phone: checkinGoal.phone },
    });

    if (!customer) {
      throw new Error(`Customer with phone ${checkinGoal.phone} does not exist`);
    }

    const newCheckinGoal = this.checkinGoalRepository.create(checkinGoal);
    return this.checkinGoalRepository.save(newCheckinGoal);
  }

  async findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find();
  }

  async findOne(id: number): Promise<CheckinGoal> {
    return this.checkinGoalRepository.findOneBy({ id });
  }

  async update(id: number, checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    console.log('Updating CheckinGoal with data:', checkinGoal);
    await this.checkinGoalRepository.update(id, checkinGoal);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinGoalRepository.delete(id);
  }

  async findByPhone(phone: string): Promise<CheckinGoal[]> {
    try {
      const query = `
            SELECT
            cg.ID,
            cg.phone,
            cg.quantity,
            ct.Name AS Checkin_Type_Name,
            cu.Name AS Unit_Name,
            ci.Name AS Interval_Name
          FROM
            Checkin_Goal cg
          JOIN
            Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
          JOIN
            Checkin_Unit cu ON cg.Unit_ID = cu.ID
          JOIN
            Checkin_Interval ci ON cg.Interval_ID = ci.ID
          WHERE
            cg.phone = ?
            `;
      // 执行查询
      const orders = await this.checkinGoalRepository.query(query, [phone]);
      
      return orders;
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get orders: ${error.message}`);
    }

  }}
