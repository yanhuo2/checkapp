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

  async findOne(ID: number): Promise<AdviceModule> {
    return this.adviceModuleRepository.findOne({ where: { ID }, relations: ['adviceTypes'] });
  }

  async create(name: string, adviceTypes: AdviceType[]): Promise<AdviceModule> {
    const adviceModule = this.adviceModuleRepository.create({
      name,
    });

    const savedModule = await this.adviceModuleRepository.save(adviceModule);
    savedModule.adviceTypes = adviceTypes;
    return this.adviceModuleRepository.save(savedModule);
  }

  async update(ID: number, name: string, adviceTypes: AdviceType[]): Promise<AdviceModule> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { ID }, relations: ['adviceTypes'] });
    if (!adviceModule) {
      return null;
    }

    adviceModule.name = name;
    adviceModule.adviceTypes = adviceTypes;
    return this.adviceModuleRepository.save(adviceModule);
  }

  async remove(ID: number): Promise<void> {
    await this.adviceModuleRepository.delete(ID);
  }

  async addAdviceType(adviseModuleId: number, adviseTypeId: number): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { ID: adviseModuleId }, relations: ['adviceTypes'] });
    const adviceType = await this.adviceTypeRepository.findOne({ where: { ID: adviseTypeId } });

    if (!adviceModule.adviceTypes.some(at => at.ID === adviceType.ID)) {
      adviceModule.adviceTypes.push(adviceType);
      await this.adviceModuleRepository.save(adviceModule);
    }
  }

  async getAdviceTypes(ID: number): Promise<number[]> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { ID }, relations: ['adviceTypes'] });
    return adviceModule.adviceTypes.map(at => at.ID);
  }

  async updateAdviceTypes(adviseModuleId: number, adviceTypes: AdviceType[]): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { ID: adviseModuleId }, relations: ['adviceTypes'] });
    if (!adviceModule) {
      return;
    }
    adviceModule.adviceTypes = adviceTypes;
    await this.adviceModuleRepository.save(adviceModule);
  }

  async removeAdviceType(adviseModuleId: number, adviseTypeId: number): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({ where: { ID: adviseModuleId }, relations: ['adviceTypes'] });
    adviceModule.adviceTypes = adviceModule.adviceTypes.filter(at => at.ID !== adviseTypeId);
    await this.adviceModuleRepository.save(adviceModule);
  }
}
