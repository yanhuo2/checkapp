import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinType } from './entities/checkin-type.entity';

@Injectable()
export class CheckinTypeService {
  constructor(
    @InjectRepository(CheckinType)
    private readonly checkinTypeRepository: Repository<CheckinType>,
  ) {}

  async create(checkinType: Partial<CheckinType>): Promise<CheckinType> {
    const newCheckinType = this.checkinTypeRepository.create(checkinType);
    return this.checkinTypeRepository.save(newCheckinType);
  }

  async findAll(): Promise<CheckinType[]> {
    return this.checkinTypeRepository.find();
  }

  async findOne(id: number): Promise<CheckinType> {
    return this.checkinTypeRepository.findOneBy({ ID: id });
  }

  async update(
    id: number,
    checkinType: Partial<CheckinType>,
  ): Promise<CheckinType> {
    await this.checkinTypeRepository.update(id, checkinType);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinTypeRepository.delete(id);
  }
}
