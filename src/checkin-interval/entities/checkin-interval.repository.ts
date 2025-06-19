import { EntityRepository, Repository } from 'typeorm';
import { CheckinInterval } from './checkin-interval.entity';

@EntityRepository(CheckinInterval)
export class CheckinIntervalRepository extends Repository<CheckinInterval> {}
