import { EntityRepository, Repository } from 'typeorm';
import { CheckinRecord } from './checkin-record.entity';

@EntityRepository(CheckinRecord)
export class CheckinRecordRepository extends Repository<CheckinRecord> {}
