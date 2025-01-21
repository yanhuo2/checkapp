import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { CreateCheckinGoalDto } from './dto/create-checkin-goal.dto';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
  ) {}

  async create(createCheckinGoalDto: CreateCheckinGoalDto): Promise<CheckinGoal> {
    console.log('Creating CheckinGoal with data:', createCheckinGoalDto);

    // 验证数据
    if (!createCheckinGoalDto.phone) {
      throw new Error('Phone field is required');
    }
    if (!createCheckinGoalDto.checkinTypeId) {
      throw new Error('CheckinTypeId field is required');
    }
    if (!createCheckinGoalDto.quantity) {
      throw new Error('Quantity field is required');
    }
    if (!createCheckinGoalDto.unitId) {
      throw new Error('UnitId field is required');
    }
    if (!createCheckinGoalDto.intervalId) {
      throw new Error('IntervalId field is required');
    }

    // 检查 Customer 表中是否存在唯一的 phone 记录
    const customer = await this.checkinGoalRepository.manager.findOne(Customer, {
      where: { phone: createCheckinGoalDto.phone },
    });

    if (!customer) {
      throw new Error(`Customer with phone ${createCheckinGoalDto.phone} does not exist`);
    }

    // 检查关联实体是否存在
    const checkinType = await this.checkinGoalRepository.manager.findOne(CheckinType, {
      where: { id: createCheckinGoalDto.checkinTypeId },
    });
    if (!checkinType) {
      throw new Error(`CheckinType with id ${createCheckinGoalDto.checkinTypeId} does not exist`);
    }

    const unit = await this.checkinGoalRepository.manager.findOne(CheckinUnit, {
      where: { id: createCheckinGoalDto.unitId },
    });
    if (!unit) {
      throw new Error(`CheckinUnit with id ${createCheckinGoalDto.unitId} does not exist`);
    }

    const interval = await this.checkinGoalRepository.manager.findOne(CheckinInterval, {
      where: { id: createCheckinGoalDto.intervalId },
    });
    if (!interval) {
      throw new Error(`CheckinInterval with id ${createCheckinGoalDto.intervalId} does not exist`);
    }

    // 创建新的 CheckinGoal 实体
    const newCheckinGoal = this.checkinGoalRepository.create({
      phone: createCheckinGoalDto.phone,
      customerId: customer.customer_id,
      checkinTypeId: createCheckinGoalDto.checkinTypeId,
      quantity: createCheckinGoalDto.quantity,
      unitId: createCheckinGoalDto.unitId,
      intervalId: createCheckinGoalDto.intervalId,
      comparisonOperator: createCheckinGoalDto.comparisonOperator || '>=',
      isQuantityRequired: createCheckinGoalDto.isQuantityRequired ?? true,
    });

    return this.checkinGoalRepository.save(newCheckinGoal);
  }

  async findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find();
  }

  async findOne(id: number): Promise<CheckinGoal> {
    try {
      const query = `
            SELECT
            cg.ID,
            cg.phone,
            cg.customer_id,
            cg.Checkin_Type_ID,
            cg.quantity,
            cg.Unit_ID,
            cg.Interval_ID,
            cg.comparison_operator,
            cg.is_quantity_required,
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
            cg.ID = ?
            `;
      // 执行查询
      const goals = await this.checkinGoalRepository.query(query, [id]);
      
      return goals[0];
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get checkin goal: ${error.message}`);
    }
  }

  async update(id: number, checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    console.log('Updating CheckinGoal with data:', checkinGoal);

    // 检查关联实体是否存在
    if (checkinGoal.checkinTypeId) {
      const checkinType = await this.checkinGoalRepository.manager.findOne(CheckinType, {
        where: { id: checkinGoal.checkinTypeId },
      });
      if (!checkinType) {
        throw new Error(`CheckinType with id ${checkinGoal.checkinTypeId} does not exist`);
      }
    }

    if (checkinGoal.unitId) {
      const unit = await this.checkinGoalRepository.manager.findOne(CheckinUnit, {
        where: { id: checkinGoal.unitId },
      });
      if (!unit) {
        throw new Error(`CheckinUnit with id ${checkinGoal.unitId} does not exist`);
      }
    }

    if (checkinGoal.intervalId) {
      const interval = await this.checkinGoalRepository.manager.findOne(CheckinInterval, {
        where: { id: checkinGoal.intervalId },
      });
      if (!interval) {
        throw new Error(`CheckinInterval with id ${checkinGoal.intervalId} does not exist`);
      }
    }

    // 更新打卡目标
    await this.checkinGoalRepository.update(id, {
      checkinTypeId: checkinGoal.checkinTypeId,
      quantity: checkinGoal.quantity,
      unitId: checkinGoal.unitId,
      intervalId: checkinGoal.intervalId,
      comparisonOperator: checkinGoal.comparisonOperator,
      isQuantityRequired: checkinGoal.isQuantityRequired,
    });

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
            cg.customer_id,
            cg.Checkin_Type_ID,
            cg.quantity,
            cg.Unit_ID,
            cg.Interval_ID,
            cg.comparison_operator,
            cg.is_quantity_required,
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
          ORDER BY
            cg.ID DESC
            `;
      // 执行查询
      const goals = await this.checkinGoalRepository.query(query, [phone]);
      
      return goals;
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get checkin goals: ${error.message}`);
    }
  }

  async findByPhoneAndType(phone: string, checkinTypeId: number): Promise<CheckinGoal> {
    try {
      const query = `
            SELECT
            cg.ID,
            cg.phone,
            cg.customer_id,
            cg.Checkin_Type_ID,
            cg.quantity,
            cg.Unit_ID,
            cg.Interval_ID,
            cg.comparison_operator,
            cg.is_quantity_required,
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
            cg.phone = ? AND cg.Checkin_Type_ID = ?
          LIMIT 1
            `;
      // 执行查询
      const goals = await this.checkinGoalRepository.query(query, [phone, checkinTypeId]);
      
      return goals[0];
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get checkin goal: ${error.message}`);
    }
  }
}
