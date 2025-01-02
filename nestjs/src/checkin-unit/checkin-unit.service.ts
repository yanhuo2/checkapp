import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinUnit } from './entities/checkin-unit.entity';

@Injectable()
export class CheckinUnitService {
  constructor(
    @InjectRepository(CheckinUnit)
    private checkinUnitRepository: Repository<CheckinUnit>,
  ) {}

  async create(createCheckinUnitDto: Partial<CheckinUnit>): Promise<CheckinUnit> {
    const checkinUnit = this.checkinUnitRepository.create(createCheckinUnitDto);
    return this.checkinUnitRepository.save(checkinUnit);
  }

  async findAll(): Promise<CheckinUnit[]> {
    return this.checkinUnitRepository.find();
  }

  async findOne(id: number): Promise<CheckinUnit> {
    return this.checkinUnitRepository.findOneBy({ id });
  }

  async update(id: number, updateCheckinUnitDto: Partial<CheckinUnit>): Promise<CheckinUnit> {
    await this.checkinUnitRepository.update(id, updateCheckinUnitDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinUnitRepository.delete(id);
  }
}
