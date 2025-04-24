import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceModuleAdviceType } from './entities/advice-module-advice-type.entity';

@Injectable()
export class AdviceModuleAdviceTypeService {
  constructor(
    @InjectRepository(AdviceModuleAdviceType)
    private readonly adviceModuleAdviceTypeRepository: Repository<AdviceModuleAdviceType>,
  ) {}

  async findAll(): Promise<AdviceModuleAdviceType[]> {
    return this.adviceModuleAdviceTypeRepository.find();
  }

  async findByAdviceModuleId(adviceModuleId: number): Promise<number[]> {
    const records = await this.adviceModuleAdviceTypeRepository.find({
      where: { adviceModuleId },
    });
    return records ? records.map((record) => record.adviceTypeId) : [];
  }

  async create(
    adviceModuleId: number,
    adviceTypeId: number,
  ): Promise<AdviceModuleAdviceType> {
    const newRecord = this.adviceModuleAdviceTypeRepository.create({
      adviceModuleId,
      adviceTypeId,
    });
    return this.adviceModuleAdviceTypeRepository.save(newRecord);
  }

  async findOne(
    adviceModuleId: number,
    adviceTypeId: number,
  ): Promise<AdviceModuleAdviceType> {
    return this.adviceModuleAdviceTypeRepository.findOne({
      where: { adviceModuleId, adviceTypeId },
    });
  }

  async update(
    adviceModuleId: number,
    adviceTypeId: number,
    newAdviceTypeId: number,
  ): Promise<AdviceModuleAdviceType> {
    await this.adviceModuleAdviceTypeRepository.update(
      { adviceModuleId, adviceTypeId },
      { adviceTypeId: newAdviceTypeId },
    );
    return this.findOne(adviceModuleId, newAdviceTypeId);
  }

  async remove(adviceModuleId: number, adviceTypeId: number): Promise<void> {
    const record = await this.findOne(adviceModuleId, adviceTypeId);
    if (!record) {
      throw new Error('Advice module advice type not found');
    }
    await this.adviceModuleAdviceTypeRepository.delete({
      adviceModuleId,
      adviceTypeId,
    });
  }
}
