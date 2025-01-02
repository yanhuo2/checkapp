import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinTypeEntity } from './entities/checkin-type.entity';

@Injectable()
export class CheckinTypeService {
  constructor(
    @InjectRepository(CheckinTypeEntity)
    private readonly checkinTypeRepository: Repository<CheckinTypeEntity>,
  ) {}

  create(createCheckinTypeDto: Partial<CheckinTypeEntity>): Promise<CheckinTypeEntity> {
    const checkinType = this.checkinTypeRepository.create(createCheckinTypeDto);
    return this.checkinTypeRepository.save(checkinType);
  }

  findAll(): Promise<CheckinTypeEntity[]> {
    return this.checkinTypeRepository.find();
  }

  findOne(id: number): Promise<CheckinTypeEntity | null> {
    return this.checkinTypeRepository.findOne({ where: { id } });
  }

  remove(id: number): Promise<void> {
    return this.checkinTypeRepository.delete(id).then(() => undefined);
  }
}
