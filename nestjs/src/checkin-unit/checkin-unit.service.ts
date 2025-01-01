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


  async findAll() {
    return this.checkinUnitRepository.find();
  }

  async findOne(id: number) {
    return this.checkinUnitRepository.findOne({ where: { id } });
  }



  async remove(id: number) {
    return this.checkinUnitRepository.delete(id);
  }
}
