import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinInterval } from './entities/checkin-interval.entity';

@Injectable()
export class CheckinIntervalService {
  constructor(
    @InjectRepository(CheckinInterval)
    private readonly checkinIntervalRepository: Repository<CheckinInterval>,
  ) {}

  findAll(): Promise<CheckinInterval[]> {
    return this.checkinIntervalRepository.find();
  }

  findOne(id: number): Promise<CheckinInterval> {
    return this.checkinIntervalRepository.findOne({ where: { id } });
  }

  async remove(id: number): Promise<void> {
    await this.checkinIntervalRepository.delete(id);
  }
}
