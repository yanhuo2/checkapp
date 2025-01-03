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

  create(createCheckinTypeDto: Partial<CheckinType>): Promise<CheckinType> {
    const checkinType = this.checkinTypeRepository.create(createCheckinTypeDto);
    return this.checkinTypeRepository.save(checkinType);
  }

  findAll(): Promise<CheckinType[]> {
    return this.checkinTypeRepository.find();
  }

  findOne(id: number): Promise<CheckinType | null> {
    return this.checkinTypeRepository.findOne({ where: { id } });
  }

  remove(id: number): Promise<void> {
    return this.checkinTypeRepository.delete(id).then(() => undefined);
  }
}
