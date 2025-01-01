import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private checkinGoalRepository: Repository<CheckinGoal>,
  ) {}

  create(checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    return this.checkinGoalRepository.save(checkinGoal);
  }

  findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find();
  }

  findOne(id: number): Promise<CheckinGoal> {
    return this.checkinGoalRepository.findOneBy({ id });
  }

  update(id: number, checkinGoal: Partial<CheckinGoal>): Promise<any> {
    return this.checkinGoalRepository.update(id, checkinGoal);
  }

  remove(id: number): Promise<any> {
    return this.checkinGoalRepository.delete(id);
  }
}
