import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class CheckinRecordService {
  constructor(
    @InjectRepository(CheckinRecord)
    private readonly checkinRecordRepository: Repository<CheckinRecord>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    const newCheckinRecord = this.checkinRecordRepository.create(checkinRecord);
    return this.checkinRecordRepository.save(newCheckinRecord);
  }

  async findAll(): Promise<CheckinRecord[]> {
    return this.checkinRecordRepository.find();
  }

  async findOne(id: number): Promise<CheckinRecord> {
    return this.checkinRecordRepository.findOneBy({ id });
  }

  async findByPhone(phone: string): Promise<CheckinRecord[]> {
    return this.checkinRecordRepository.find({ where: { phone } });
  }

  async update(id: number, checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, checkinRecord);
    return this.findOne(id);
  }

  async updateQuantity(id: number, quantity: number): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, { quantity });
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinRecordRepository.delete(id);
  }

  async getFields(): Promise<string[]> {
    const fields = this.checkinRecordRepository.metadata.columns.map(column => column.propertyName);
    return fields;
  }

  async findRecordByFields(
    phone: string,
    checkinTypeId: number,
    unitId: number,
    date: string,
    customer_id: string
  ): Promise<number | null> {
    const record = await this.checkinRecordRepository.findOne({
      where: {
        phone,
        checkinTypeId,
        unitId,
        completionTime: date,
        customer_id,
      },
      select: ['id']
    });
    return record ? record.id : null;
  }
}
