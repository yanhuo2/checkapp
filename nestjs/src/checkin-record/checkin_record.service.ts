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
}
