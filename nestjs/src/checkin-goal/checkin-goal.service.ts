import { Injectable } from '@nestjs/common';
import { UpdateResult, DeleteResult } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
  ) {}

  findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find();
  }

  findByPhone(phone: string): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find({ where: { phone } });
  }

findOne(id: number): Promise<CheckinGoal> {
  return this.checkinGoalRepository.findOne({ where: { id } });
}

  async create(checkinGoal: CheckinGoal): Promise<CheckinGoal> {
    return this.checkinGoalRepository.save(checkinGoal);
  }

async update(id: number, checkinGoal: CheckinGoal): Promise<UpdateResult> {
  return this.checkinGoalRepository.update(id, checkinGoal);
}

async remove(id: number): Promise<DeleteResult> {
  return this.checkinGoalRepository.delete(id);
}
}
