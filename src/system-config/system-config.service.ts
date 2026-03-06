import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { SystemConfig } from './entities/system-config.entity';
import { CreateSystemConfigDto } from './dto/create-system-config.dto';
import { UpdateSystemConfigDto } from './dto/update-system-config.dto';
import { QuerySystemConfigDto } from './dto/query-system-config.dto';

/**
 * 系统配置服务
 */
@Injectable()
export class SystemConfigService {
  constructor(
    @InjectRepository(SystemConfig)
    private readonly systemConfigRepository: Repository<SystemConfig>,
  ) {}

  /**
   * 创建配置
   */
  async create(createDto: CreateSystemConfigDto): Promise<SystemConfig> {
    // 检查配置键是否已存在
    const existingConfig = await this.systemConfigRepository.findOne({
      where: { configKey: createDto.configKey },
    });

    if (existingConfig) {
      throw new ConflictException(`配置键 ${createDto.configKey} 已存在`);
    }

    const config = this.systemConfigRepository.create(createDto);
    return await this.systemConfigRepository.save(config);
  }

  /**
   * 查询所有配置
   */
  async findAll(queryDto?: QuerySystemConfigDto): Promise<SystemConfig[]> {
    const where: any = {};

    if (queryDto?.category) {
      where.category = queryDto.category;
    }

    if (queryDto?.configKey) {
      where.configKey = Like(`%${queryDto.configKey}%`);
    }

    if (queryDto?.label) {
      where.label = Like(`%${queryDto.label}%`);
    }

    if (queryDto?.isPublic) {
      where.isPublic = parseInt(queryDto.isPublic);
    }

    const configs = await this.systemConfigRepository.find({
      where,
      order: { category: 'ASC', sortOrder: 'ASC' },
    });

    // 对敏感信息进行脱敏处理
    return configs.map((config) => this.maskSensitiveData(config));
  }

  /**
   * 根据ID查询配置
   */
  async findOne(id: number): Promise<SystemConfig> {
    const config = await this.systemConfigRepository.findOne({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException(`配置ID ${id} 不存在`);
    }

    return this.maskSensitiveData(config);
  }

  /**
   * 根据配置键查询配置
   */
  async findByKey(configKey: string): Promise<SystemConfig | null> {
    const config = await this.systemConfigRepository.findOne({
      where: { configKey },
    });

    return config ? this.maskSensitiveData(config) : null;
  }

  /**
   * 根据分类查询配置
   */
  async findByCategory(category: string): Promise<SystemConfig[]> {
    const configs = await this.systemConfigRepository.find({
      where: { category },
      order: { sortOrder: 'ASC' },
    });

    return configs.map((config) => this.maskSensitiveData(config));
  }

  /**
   * 获取公开配置（供前端使用）
   */
  async findPublicConfigs(): Promise<Record<string, any>> {
    const configs = await this.systemConfigRepository.find({
      where: { isPublic: 1, isEnable: 1 },
    });

    const result: Record<string, any> = {};
    for (const config of configs) {
      result[config.configKey] = this.parseConfigValue(config);
    }

    return result;
  }

  /**
   * 更新配置
   */
  async update(id: number, updateDto: UpdateSystemConfigDto): Promise<SystemConfig> {
    const config = await this.findOne(id);

    // 如果更新了配置键，检查是否与其他配置冲突
    if (updateDto.configKey && updateDto.configKey !== config.configKey) {
      const existingConfig = await this.systemConfigRepository.findOne({
        where: { configKey: updateDto.configKey },
      });

      if (existingConfig) {
        throw new ConflictException(`配置键 ${updateDto.configKey} 已存在`);
      }
    }

    Object.assign(config, updateDto);
    return await this.systemConfigRepository.save(config);
  }

  /**
   * 批量更新配置
   */
  async batchUpdate(updates: Array<{ id: number; configValue: string; updatedBy?: string }>): Promise<void> {
    for (const update of updates) {
      const config = await this.systemConfigRepository.findOne({
        where: { id: update.id },
      });

      if (config) {
        config.configValue = update.configValue;
        if (update.updatedBy) {
          config.updatedBy = update.updatedBy;
        }
        await this.systemConfigRepository.save(config);
      }
    }
  }

  /**
   * 删除配置
   */
  async remove(id: number): Promise<void> {
    const config = await this.findOne(id);
    await this.systemConfigRepository.remove(config);
  }

  /**
   * 获取配置值（根据类型解析）
   */
  async getConfigValue(configKey: string): Promise<any> {
    const config = await this.systemConfigRepository.findOne({
      where: { configKey, isEnable: 1 },
    });

    if (!config) {
      return null;
    }
    console.log(config, 'config')
    return this.parseConfigValue(config);
  }

  /**
   * 设置配置值
   */
  async setConfigValue(configKey: string, value: any, updatedBy?: string): Promise<void> {
    const config = await this.systemConfigRepository.findOne({
      where: { configKey },
    });

    if (!config) {
      throw new NotFoundException(`配置键 ${configKey} 不存在`);
    }

    config.configValue = this.stringifyConfigValue(value, config.configType);
    if (updatedBy) {
      config.updatedBy = updatedBy;
    }

    await this.systemConfigRepository.save(config);
  }

  /**
   * 解析配置值（根据类型）
   */
  private parseConfigValue(config: SystemConfig): any {
    if (!config.configValue) {
      return config.defaultValue ? this.parseValue(config.defaultValue, config.configType) : null;
    }

    return this.parseValue(config.configValue, config.configType);
  }

  /**
   * 解析值
   */
  private parseValue(value: string, type: string): any {
    switch (type) {
      case 'number':
        return parseFloat(value);
      case 'boolean':
        return value === 'true' || value === '1';
      case 'json':
        try {
          return JSON.parse(value);
        } catch (error) {
          // 尝试修复常见的 JSON 格式问题
          try {
            // 1. 移除末尾的逗号（在 } 或 ] 之前）
            let fixedValue = value.replace(/,(\s*[}\]])/g, '$1');
            
            // 2. 为没有引号的属性名添加引号
            fixedValue = fixedValue.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)(\s*:)/g, '$1"$2"$3');
            
            return JSON.parse(fixedValue);
          } catch {
            console.error('JSON 解析失败:', error);
            return null;
          }
        }
      case 'string':
      case 'text':
      default:
        return value;
    }
  }

  /**
   * 将值转换为字符串
   */
  private stringifyConfigValue(value: any, type: string): string {
    switch (type) {
      case 'json':
        return JSON.stringify(value);
      case 'boolean':
        return value ? 'true' : 'false';
      case 'number':
      case 'string':
      case 'text':
      default:
        return String(value);
    }
  }

  /**
   * 对敏感数据进行脱敏处理
   */
  private maskSensitiveData(config: SystemConfig): SystemConfig {
    if (config.isSensitive && config.configValue) {
      const masked = { ...config };
      // 保留前2个字符，其余用*代替
      if (masked.configValue.length > 2) {
        masked.configValue = masked.configValue.substring(0, 2) + '****';
      } else {
        masked.configValue = '****';
      }
      return masked;
    }
    return config;
  }

  /**
   * 获取所有分类
   */
  async getAllCategories(): Promise<Array<{ category: string; count: number }>> {
    const result = await this.systemConfigRepository
      .createQueryBuilder('config')
      .select('config.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .groupBy('config.category')
      .orderBy('config.category', 'ASC')
      .getRawMany();

    return result.map((item) => ({
      category: item.category,
      count: parseInt(item.count),
    }));
  }
}

