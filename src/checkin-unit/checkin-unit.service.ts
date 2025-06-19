import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinUnit } from './entities/checkin-unit.entity';

@Injectable()
export class CheckinUnitService {
  constructor(
    @InjectRepository(CheckinUnit)
    private readonly checkinUnitRepository: Repository<CheckinUnit>,
  ) {}

  async create(checkinUnit: Partial<CheckinUnit>): Promise<CheckinUnit> {
    const newCheckinUnit = this.checkinUnitRepository.create(checkinUnit);
    return this.checkinUnitRepository.save(newCheckinUnit);
  }

  async findAll(): Promise<CheckinUnit[]> {
    return this.checkinUnitRepository.find({
      select: {
        ID: true,
        name: true,
      },
    });
  }

  async findOne(id: number): Promise<CheckinUnit> {
    return this.checkinUnitRepository.findOne({
      where: { ID: id },
      select: {
        ID: true,
        name: true,
      },
    });
  }

  async update(
    id: number,
    checkinUnit: Partial<CheckinUnit>,
  ): Promise<CheckinUnit> {
    await this.checkinUnitRepository.update(id, checkinUnit);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinUnitRepository.delete(id);
  }
}
