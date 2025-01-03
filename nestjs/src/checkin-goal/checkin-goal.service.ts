import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
  ) {}

  async create(checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    const newCheckinGoal = this.checkinGoalRepository.create(checkinGoal);
    return this.checkinGoalRepository.save(newCheckinGoal);
  }

  async findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find();
  }

  async findOne(id: number): Promise<CheckinGoal> {
    return this.checkinGoalRepository.findOneBy({ id });
  }

  async update(id: number, checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    await this.checkinGoalRepository.update(id, checkinGoal);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinGoalRepository.delete(id);
  }
}
