import { EntityRepository, Repository } from 'typeorm';
import { CheckinGoal } from './checkin-goal.entity';

@EntityRepository(CheckinGoal)
export class CheckinGoalRepository extends Repository<CheckinGoal> {}
