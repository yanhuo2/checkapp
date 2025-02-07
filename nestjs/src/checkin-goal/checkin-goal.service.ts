import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Customer } from '../customer/entities/customer.entity';
import { CreateCheckinGoalDto } from './dto/create-checkin-goal.dto';
import { UpdateCheckinGoalDto } from './dto/update-checkin-goal.dto';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
    @InjectRepository(CheckinType)
    private readonly checkinTypeRepository: Repository<CheckinType>,
    @InjectRepository(CheckinUnit)
    private readonly checkinUnitRepository: Repository<CheckinUnit>,
    @InjectRepository(CheckinInterval)
    private readonly checkinIntervalRepository: Repository<CheckinInterval>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(createCheckinGoalDto: CreateCheckinGoalDto): Promise<CheckinGoal> {
    // 验证 CheckinType 是否存在
    const checkinType = await this.checkinTypeRepository.findOne({
      where: { ID: createCheckinGoalDto.checkinTypeId },
    });
    if (!checkinType) {
      throw new NotFoundException(`CheckinType with ID ${createCheckinGoalDto.checkinTypeId} not found`);
    }

    // 验证 CheckinUnit 是否存在
    const checkinUnit = await this.checkinUnitRepository.findOne({
      where: { ID: createCheckinGoalDto.unitId },
    });
    if (!checkinUnit) {
      throw new NotFoundException(`CheckinUnit with ID ${createCheckinGoalDto.unitId} not found`);
    }

    // 验证 CheckinInterval 是否存在
    const checkinInterval = await this.checkinIntervalRepository.findOne({
      where: { ID: createCheckinGoalDto.intervalId },
    });
    if (!checkinInterval) {
      throw new NotFoundException(`CheckinInterval with ID ${createCheckinGoalDto.intervalId} not found`);
    }

    // 验证 Customer 是否存在
    const customer = await this.customerRepository.findOne({
      where: { customerId: createCheckinGoalDto.customerId },
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${createCheckinGoalDto.customerId} not found`);
    }

    const checkinGoal = this.checkinGoalRepository.create({
      phone: createCheckinGoalDto.phone,
      customerId: customer.customerId,
      checkinTypeId: createCheckinGoalDto.checkinTypeId,
      quantity: createCheckinGoalDto.quantity,
      unitId: createCheckinGoalDto.unitId,
      intervalId: createCheckinGoalDto.intervalId,
      comparisonOperator: createCheckinGoalDto.comparisonOperator,
      isQuantityRequired: createCheckinGoalDto.isQuantityRequired,
    });

    return this.checkinGoalRepository.save(checkinGoal);
  }

  async findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find({
      relations: ['customer', 'checkinType', 'unit', 'interval'],
    });
  }

  async findOne(ID: number): Promise<CheckinGoal> {
    const checkinGoal = await this.checkinGoalRepository.findOne({
      where: { ID },
      relations: ['customer', 'checkinType', 'unit', 'interval'],
    });

    if (!checkinGoal) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }

    // 获取关联的 CheckinType
    const checkinType = await this.checkinTypeRepository.findOne({
      where: { ID: checkinGoal.checkinTypeId },
    });
    if (checkinType) {
      checkinGoal.checkinType = checkinType;
    }

    // 获取关联的 CheckinUnit
    const checkinUnit = await this.checkinUnitRepository.findOne({
      where: { ID: checkinGoal.unitId },
    });
    if (checkinUnit) {
      checkinGoal.unit = checkinUnit;
    }

    // 获取关联的 CheckinInterval
    const checkinInterval = await this.checkinIntervalRepository.findOne({
      where: { ID: checkinGoal.intervalId },
    });
    if (checkinInterval) {
      checkinGoal.interval = checkinInterval;
    }

    return checkinGoal;
  }

  async update(ID: number, updateCheckinGoalDto: UpdateCheckinGoalDto): Promise<CheckinGoal> {
    console.log('=== UPDATE OPERATION START ===');
    console.log('1. Received update request for ID:', ID);
    console.log('2. Update DTO:', JSON.stringify(updateCheckinGoalDto, null, 2));

    const checkinGoal = await this.findOne(ID);
    if (!checkinGoal) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }

    console.log('3. Found original checkinGoal:', JSON.stringify(checkinGoal, null, 2));

    // 验证 CheckinType 是否存在
    if (updateCheckinGoalDto.checkinTypeId) {
      console.log('4. Validating checkinTypeId:', updateCheckinGoalDto.checkinTypeId);
      const checkinType = await this.checkinTypeRepository.findOne({
        where: { ID: updateCheckinGoalDto.checkinTypeId },
      });
      if (!checkinType) {
        throw new NotFoundException(`CheckinType with ID ${updateCheckinGoalDto.checkinTypeId} not found`);
      }
      console.log('5. Found valid checkinType:', JSON.stringify(checkinType, null, 2));
    }

    // 验证 CheckinUnit 是否存在
    if (updateCheckinGoalDto.unitId) {
      console.log('7. Validating unitId:', updateCheckinGoalDto.unitId);
      const checkinUnit = await this.checkinUnitRepository.findOne({
        where: { ID: updateCheckinGoalDto.unitId },
      });
      if (!checkinUnit) {
        throw new NotFoundException(`CheckinUnit with ID ${updateCheckinGoalDto.unitId} not found`);
      }
      console.log('8. Found valid checkinUnit:', JSON.stringify(checkinUnit, null, 2));
    }

    // 验证 CheckinInterval 是否存在
    if (updateCheckinGoalDto.intervalId) {
      console.log('9. Validating intervalId:', updateCheckinGoalDto.intervalId);
      const checkinInterval = await this.checkinIntervalRepository.findOne({
        where: { ID: updateCheckinGoalDto.intervalId },
      });
      if (!checkinInterval) {
        throw new NotFoundException(`CheckinInterval with ID ${updateCheckinGoalDto.intervalId} not found`);
      }
      console.log('10. Found valid checkinInterval:', JSON.stringify(checkinInterval, null, 2));
    }

    try {
      // 使用 queryBuilder 进行更新
      await this.checkinGoalRepository
        .createQueryBuilder()
        .update(CheckinGoal)
        .set({
          phone: updateCheckinGoalDto.phone,
          checkinTypeId: updateCheckinGoalDto.checkinTypeId,
          quantity: updateCheckinGoalDto.quantity,
          unitId: updateCheckinGoalDto.unitId,
          intervalId: updateCheckinGoalDto.intervalId,
          comparisonOperator: updateCheckinGoalDto.comparisonOperator,
          isQuantityRequired: updateCheckinGoalDto.isQuantityRequired,
        })
        .where('ID = :id', { id: ID })
        .execute();

      console.log('11. Update executed');

      // 重新获取更新后的实体（包含关联关系）
      const result = await this.findOne(ID);
      console.log('12. Final result:', JSON.stringify(result, null, 2));
      console.log('=== UPDATE OPERATION END ===');
      return result;
    } catch (error) {
      console.error('Error during update operation:', error);
      throw error;
    }
  }

  async remove(ID: number): Promise<void> {
    const result = await this.checkinGoalRepository.delete(ID);
    if (result.affected === 0) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }
  }

  async findByPhoneAndType(phone: string, checkinTypeId: number): Promise<CheckinGoal> {
    return this.checkinGoalRepository.findOne({
      where: {
        phone,
        checkinTypeId,
      },
    });
  }

  async findByPhone(phone: string): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find({
      where: { phone },
      relations: ['customer', 'checkinType', 'unit', 'interval'],
    });
  }
}
