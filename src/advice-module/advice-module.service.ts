import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection, In } from 'typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { AdviceModuleAdviceType } from '../advice-module-advice-type/entities/advice-module-advice-type.entity';

@Injectable()
export class AdviceModuleService {
  private readonly logger = new Logger(AdviceModuleService.name);

  constructor(
    @InjectRepository(AdviceModule)
    private readonly adviceModuleRepository: Repository<AdviceModule>,
    @InjectRepository(AdviceType)
    private readonly adviceTypeRepository: Repository<AdviceType>,
    @InjectRepository(AdviceModuleAdviceType)
    private readonly adviceModuleAdviceTypeRepository: Repository<AdviceModuleAdviceType>,
    private connection: Connection,
  ) {}

  async findAll(): Promise<any[]> {
    this.logger.log('开始查询所有建议模块');
    try {
      // 先检查Advice_Type表中是否有数据
      const adviceTypes = await this.adviceTypeRepository.find();
      this.logger.log(`当前Advice_Type表中有 ${adviceTypes.length} 条数据`);
      
      // 查询所有模块和关联表数据
      const modules = await this.adviceModuleRepository.find();
      this.logger.log(`查询到 ${modules.length} 个建议模块`);
      
      // 手动查询关联表数据
      const result = [];
      
      for (const module of modules) {
        // 查询每个模块的关联类型
        const relations = await this.adviceModuleAdviceTypeRepository.find({
          where: { adviceModuleId: module.ID },
        });
        this.logger.log(`模块 ${module.ID} 有 ${relations.length} 个关联类型`);
        
        // 获取关联的建议类型实体
        const typeIds = relations.map(rel => rel.adviceTypeId);
        let relatedTypes = [];
        
        if (typeIds.length > 0) {
          relatedTypes = await this.adviceTypeRepository.findBy({
            ID: In(typeIds)
          });
          this.logger.log(`找到 ${relatedTypes.length} 个关联的建议类型`);
        }
        
        // 构建结果对象
        result.push({
          ID: module.ID,
          name: module.name,
          adviceTypes: relatedTypes,
        });
      }

      this.logger.debug(`返回结果: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`查询建议模块失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(ID: number): Promise<AdviceModule> {
    return this.adviceModuleRepository.findOne({
      where: { ID },
      relations: ['adviceTypes'],
    });
  }

  async create(name: string, adviceTypes: AdviceType[]): Promise<AdviceModule> {
    const adviceModule = this.adviceModuleRepository.create({
      name,
    });

    const savedModule = await this.adviceModuleRepository.save(adviceModule);
    savedModule.adviceTypes = adviceTypes;
    return this.adviceModuleRepository.save(savedModule);
  }

  async update(
    ID: number,
    name: string,
    adviceTypes: AdviceType[],
  ): Promise<AdviceModule> {
    const adviceModule = await this.adviceModuleRepository.findOne({
      where: { ID },
      relations: ['adviceTypes'],
    });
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

  async addAdviceType(
    adviseModuleId: number,
    adviseTypeId: number,
  ): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({
      where: { ID: adviseModuleId },
      relations: ['adviceTypes'],
    });
    const adviceType = await this.adviceTypeRepository.findOne({
      where: { ID: adviseTypeId },
    });

    if (!adviceModule.adviceTypes.some((at) => at.ID === adviceType.ID)) {
      adviceModule.adviceTypes.push(adviceType);
      await this.adviceModuleRepository.save(adviceModule);
    }
  }

  async getAdviceTypes(ID: number): Promise<number[]> {
    const adviceModule = await this.adviceModuleRepository.findOne({
      where: { ID },
      relations: ['adviceTypes'],
    });
    return adviceModule.adviceTypes.map((at) => at.ID);
  }

  async updateAdviceTypes(
    adviseModuleId: number,
    adviceTypes: AdviceType[],
  ): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({
      where: { ID: adviseModuleId },
      relations: ['adviceTypes'],
    });
    if (!adviceModule) {
      return;
    }
    adviceModule.adviceTypes = adviceTypes;
    await this.adviceModuleRepository.save(adviceModule);
  }

  async removeAdviceType(
    adviseModuleId: number,
    adviseTypeId: number,
  ): Promise<void> {
    const adviceModule = await this.adviceModuleRepository.findOne({
      where: { ID: adviseModuleId },
      relations: ['adviceTypes'],
    });
    adviceModule.adviceTypes = adviceModule.adviceTypes.filter(
      (at) => at.ID !== adviseTypeId,
    );
    await this.adviceModuleRepository.save(adviceModule);
  }
}
