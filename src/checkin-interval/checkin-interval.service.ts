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

  async create(
    checkinInterval: Partial<CheckinInterval>,
  ): Promise<CheckinInterval> {
    const newCheckinInterval =
      this.checkinIntervalRepository.create(checkinInterval);
    return this.checkinIntervalRepository.save(newCheckinInterval);
  }

  async findAll(): Promise<CheckinInterval[]> {
    return this.checkinIntervalRepository.find({
      select: {
        ID: true,
        name: true,
      },
    });
  }

  async findOne(id: number): Promise<CheckinInterval> {
    return this.checkinIntervalRepository.findOne({
      where: { ID: id },
      select: {
        ID: true,
        name: true,
      },
    });
  }

  async update(
    id: number,
    checkinInterval: Partial<CheckinInterval>,
  ): Promise<CheckinInterval> {
    await this.checkinIntervalRepository.update(id, checkinInterval);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinIntervalRepository.delete(id);
  }
}
