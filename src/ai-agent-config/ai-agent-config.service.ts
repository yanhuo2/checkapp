import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { AiAgentConfig } from './entities/ai-agent-config.entity';
import { CreateAiAgentConfigDto, UpdateAiAgentConfigDto, QueryAiAgentConfigDto } from './dto';

/**
 * AI智能体配置服务
 */
@Injectable()
export class AiAgentConfigService {
  constructor(
    @InjectRepository(AiAgentConfig)
    private readonly aiAgentConfigRepository: Repository<AiAgentConfig>,
  ) {}

  /**
   * 创建AI智能体配置
   */
  async create(createDto: CreateAiAgentConfigDto): Promise<AiAgentConfig> {
    // 检查AI智能体ID是否已存在
    const existingConfig = await this.aiAgentConfigRepository.findOne({
      where: { aiAgentId: createDto.aiAgentId },
    });

    if (existingConfig) {
      throw new BadRequestException(`AI智能体ID ${createDto.aiAgentId} 已存在配置`);
    }

    const config = this.aiAgentConfigRepository.create(createDto);
    return await this.aiAgentConfigRepository.save(config);
  }

  /**
   * 查询AI智能体配置列表
   */
  async findAll(queryDto: QueryAiAgentConfigDto): Promise<{ data: AiAgentConfig[]; total: number }> {
    const { name, aiAgentId, isActive, page = 1, pageSize = 10 } = queryDto;

    const queryBuilder = this.aiAgentConfigRepository.createQueryBuilder('config');

    // 条件查询
    if (name) {
      queryBuilder.andWhere('config.name LIKE :name', { name: `%${name}%` });
    }

    if (aiAgentId) {
      queryBuilder.andWhere('config.aiAgentId LIKE :aiAgentId', { aiAgentId: `%${aiAgentId}%` });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('config.isActive = :isActive', { isActive });
    }

    // 排序
    queryBuilder.orderBy('config.createdAt', 'DESC');

    // 分页
    const skip = (page - 1) * pageSize;
    queryBuilder.skip(skip).take(pageSize);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  /**
   * 根据ID查询AI智能体配置
   */
  async findOne(id: number): Promise<AiAgentConfig> {
    const config = await this.aiAgentConfigRepository.findOne({ where: { id } });

    if (!config) {
      throw new NotFoundException(`AI智能体配置ID ${id} 不存在`);
    }

    return config;
  }

  /**
   * 根据AI智能体ID查询配置
   */
  async findByAiAgentId(aiAgentId: number): Promise<AiAgentConfig | null> {
    return await this.aiAgentConfigRepository.findOne({ where: { aiAgentId } });
  }

  /**
   * 更新AI智能体配置
   */
  async update(id: number, updateDto: UpdateAiAgentConfigDto): Promise<AiAgentConfig> {
    const config = await this.findOne(id);

    // 如果要更新AI智能体ID，检查是否与其他配置冲突
    if (updateDto.aiAgentId && updateDto.aiAgentId !== config.aiAgentId) {
      const existingConfig = await this.aiAgentConfigRepository.findOne({
        where: { aiAgentId: updateDto.aiAgentId },
      });

      if (existingConfig) {
        throw new BadRequestException(`AI智能体ID ${updateDto.aiAgentId} 已存在配置`);
      }
    }

    Object.assign(config, updateDto);
    return await this.aiAgentConfigRepository.save(config);
  }

  /**
   * 删除AI智能体配置
   */
  async remove(id: number): Promise<void> {
    const config = await this.findOne(id);
    await this.aiAgentConfigRepository.remove(config);
  }

  /**
   * 获取所有启用的配置
   */
  async findAllActive(): Promise<AiAgentConfig[]> {
    return await this.aiAgentConfigRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }
}

