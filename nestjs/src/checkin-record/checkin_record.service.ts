import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';

@Injectable()
export class CheckinRecordService {
  constructor(
    @InjectRepository(CheckinRecord)
    private checkinRecordRepository: Repository<CheckinRecord>,
  ) {}

  create(checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    return this.checkinRecordRepository.save(checkinRecord);
  }

  findAll(): Promise<CheckinRecord[]> {
    return this.checkinRecordRepository.find();
  }

  findOne(id: number): Promise<CheckinRecord> {
    return this.checkinRecordRepository.findOneBy({ id });
  }

  update(id: number, checkinRecord: Partial<CheckinRecord>): Promise<any> {
    return this.checkinRecordRepository.update(id, checkinRecord);
  }

  remove(id: number): Promise<any> {
    return this.checkinRecordRepository.delete(id);
  }

  async findRecordByFields(
    phone: string,
    checkinTypeId: number,
    unitId: number,
    date: string
  ): Promise<CheckinRecord | null> {
    return this.checkinRecordRepository.findOne({
      where: {
        phone,
        checkinTypeId,
        unitId,
        completionTime: date
      }
    });
  }

  async updateQuantity(id: number, quantity: number): Promise<void> {
    await this.checkinRecordRepository.update(id, { quantity });
  }

  async getByPhone(phone: string): Promise<any[]> {
    return this.checkinRecordRepository
      .createQueryBuilder('cr')
      .select([
        'cr.id',
        'cr.phone',
        'cr.checkinTypeId',
        'ct.name',
        'cr.quantity',
        'cr.unitId',
        'cu.name',
        'cr.completionTime'
      ])
      .leftJoin('cr.checkinType', 'ct')
      .leftJoin('cr.unit', 'cu')
      .where('cr.phone = :phone', { phone })
      .orderBy('cr.completionTime', 'ASC')
      .getRawMany();
  }
}
