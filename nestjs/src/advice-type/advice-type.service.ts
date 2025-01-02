import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceType } from './entities/advice-type.entity';

@Injectable()
export class AdviceTypeService {
  constructor(
    @InjectRepository(AdviceType)
    private adviceTypeRepository: Repository<AdviceType>,
  ) {}

  async findAll(): Promise<AdviceType[]> {
    return this.adviceTypeRepository.find();
  }

async findOne(id: number): Promise<AdviceType | undefined> {
  return this.adviceTypeRepository.findOne({ where: { id } });
}

  async create(adviceType: Partial<AdviceType>): Promise<AdviceType> {
    const newAdviceType = this.adviceTypeRepository.create(adviceType);
    return this.adviceTypeRepository.save(newAdviceType);
  }

async update(id: number, adviceType: Partial<AdviceType>): Promise<AdviceType> {
  await this.adviceTypeRepository.update({ id }, adviceType);
  return this.adviceTypeRepository.findOne({ where: { id } });
}

  async remove(id: number): Promise<void> {
    await this.adviceTypeRepository.delete(id);
  }
}
