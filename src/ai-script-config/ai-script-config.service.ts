import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiScriptConfig } from './entities/ai-script-config.entity';
import { CreateAiScriptConfigDto, UpdateAiScriptConfigDto, QueryAiScriptConfigDto } from './dto';

/**
 * AI话术配置服务类
 */
@Injectable()
export class AiScriptConfigService {
  constructor(
    @InjectRepository(AiScriptConfig)
    private readonly aiScriptConfigRepository: Repository<AiScriptConfig>,
  ) {}

  /**
   * 创建AI话术配置
   */
  async create(createDto: CreateAiScriptConfigDto): Promise<AiScriptConfig> {
    // 验证业务逻辑
    this.validateConfigData(createDto);
    
    const config = this.aiScriptConfigRepository.create(createDto);
    return await this.aiScriptConfigRepository.save(config);
  }

  /**
   * 查询所有配置
   */
  async findAll(queryDto?: QueryAiScriptConfigDto): Promise<AiScriptConfig[]> {
    const where: any = {};
    
    if (queryDto?.configType) {
      where.configType = queryDto.configType;
    }
    
    if (queryDto?.followupTypeId) {
      where.followupTypeId = queryDto.followupTypeId;
    }
    
    return await this.aiScriptConfigRepository.find({
      where,
      order: { id: 'ASC' }
    });
  }

  /**
   * 根据ID查询配置
   */
  async findOne(id: number): Promise<AiScriptConfig> {
    const config = await this.aiScriptConfigRepository.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`配置ID ${id} 不存在`);
    }
    return config;
  }

  /**
   * 更新配置
   */
  async update(id: number, updateDto: UpdateAiScriptConfigDto): Promise<AiScriptConfig> {
    const existingConfig = await this.findOne(id);
    this.validateConfigData(updateDto);
    
    await this.aiScriptConfigRepository.update(id, updateDto);
    return await this.findOne(id);
  }

  /**
   * 删除配置
   */
  async remove(id: number): Promise<void> {
    const config = await this.findOne(id);
    await this.aiScriptConfigRepository.remove(config);
  }

  /**
   * 验证配置数据
   */
  private validateConfigData(dto: CreateAiScriptConfigDto | UpdateAiScriptConfigDto): void {
    if (dto.configType === 'followup_type' && !dto.followupTypeId) {
      throw new BadRequestException('当配置类型为followup_type时，followupTypeId不能为空');
    }
    
    if (dto.configType === 'global' && dto.followupTypeId) {
      throw new BadRequestException('当配置类型为global时，followupTypeId必须为空');
    }
  }
}
