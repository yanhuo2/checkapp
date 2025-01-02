import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';

@Injectable()
export class AdviceModuleService {
  constructor(
    @InjectRepository(AdviceModule)
    private readonly adviceModuleRepository: Repository<AdviceModule>,
    @InjectRepository(AdviceType)
    private readonly adviceTypeRepository: Repository<AdviceType>,
  ) {}

  async findAll(): Promise<AdviceModule[]> {
    return this.adviceModuleRepository.find({ relations: ['adviceTypes'] });
  }

  async findOne(id: number): Promise<AdviceModule> {
    return this.adviceModuleRepository.findOne({ where: { id }, relations: ['adviceTypes'] });
  }

  async create(createAdviceModuleDto: { name: string; adviceTypeIds: number[] }): Promise<AdviceModule> {
    const adviceModule = this.adviceModuleRepository.create(createAdviceModuleDto);
    await this.adviceModuleRepository.save(adviceModule);

    const adviceTypes = await this.adviceTypeRepository.findByIds(createAdviceModuleDto.adviceTypeIds);
    adviceModule.adviceTypes = adviceTypes;
    await this.adviceModuleRepository.save(adviceModule);

    return adviceModule;
  }

  async update(id: number, updateAdviceModuleDto: { name?: string; adviceTypeIds?: number[] }): Promise<AdviceModule> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { id }, relations: ['adviceTypes'] });

    if (updateAdviceModuleDto.name) {
      adviceModule.name = updateAdviceModuleDto.name;
    }

    if (updateAdviceModuleDto.adviceTypeIds) {
      const adviceTypes = await this.adviceTypeRepository.findByIds(updateAdviceModuleDto.adviceTypeIds);
      adviceModule.adviceTypes = adviceTypes;
    }

    await this.adviceModuleRepository.save(adviceModule);
    return adviceModule;
  }

  async remove(id: number): Promise<void> {
    await this.adviceModuleRepository.delete(id);
  }

  async createAdviceType(adviseModuleId: number, adviseTypeId: number): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { id: adviseModuleId }, relations: ['adviceTypes'] });
    const adviceType = await this.adviceTypeRepository.findOne({ where: { id: adviseTypeId } });

    if (!adviceModule.adviceTypes.some(at => at.id === adviceType.id)) {
      adviceModule.adviceTypes.push(adviceType);
      await this.adviceModuleRepository.save(adviceModule);
    }
  }

  async readAdviceTypes(id: number): Promise<number[]> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { id }, relations: ['adviceTypes'] });
    return adviceModule.adviceTypes.map(at => at.id);
  }

  async updateAdviceTypes(adviseModuleId: number, adviseTypeIds: number[]): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { id: adviseModuleId }, relations: ['adviceTypes'] });
    const adviceTypes = await this.adviceTypeRepository.findByIds(adviseTypeIds);

    adviceModule.adviceTypes = adviceTypes;
    await this.adviceModuleRepository.save(adviceModule);
  }

  async deleteAdviceType(adviseModuleId: number, adviseTypeId: number): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { id: adviseModuleId }, relations: ['adviceTypes'] });
    adviceModule.adviceTypes = adviceModule.adviceTypes.filter(at => at.id !== adviseTypeId);
    await this.adviceModuleRepository.save(adviceModule);
  }
}
