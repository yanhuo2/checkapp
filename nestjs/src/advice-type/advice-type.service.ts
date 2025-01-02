import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceTypeEntity } from './entities/advice-type.entity';

@Injectable()
export class AdviceTypeService {
  constructor(
    @InjectRepository(AdviceTypeEntity)
    private adviceTypeRepository: Repository<AdviceTypeEntity>,
  ) {}

  async findAll(): Promise<AdviceTypeEntity[]> {
    return this.adviceTypeRepository.find();
  }

async findOne(id: number): Promise<AdviceTypeEntity | undefined> {
  return this.adviceTypeRepository.findOne({ where: { id } });
}

  async create(adviceType: Partial<AdviceTypeEntity>): Promise<AdviceTypeEntity> {
    const newAdviceType = this.adviceTypeRepository.create(adviceType);
    return this.adviceTypeRepository.save(newAdviceType);
  }

async update(id: number, adviceType: Partial<AdviceTypeEntity>): Promise<AdviceTypeEntity> {
  await this.adviceTypeRepository.update({ id }, adviceType);
  return this.adviceTypeRepository.findOne({ where: { id } });
}

  async remove(id: number): Promise<void> {
    await this.adviceTypeRepository.delete(id);
  }
}
