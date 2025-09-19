import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueueConfig } from './entities/queue-config.entity';
import { CreateQueueConfigDto, UpdateQueueConfigDto, BatchUpdateQueueConfigDto } from './dto/queue-config.dto';
import { JOB_TYPES, getQueueNames } from '../common/queue/queue.constants';

/**
 * 队列配置服务
 * 管理队列任务的启用/禁用状态
 */
@Injectable()
export class QueueConfigService implements OnApplicationBootstrap {
  private readonly logger = new Logger(QueueConfigService.name);
  private configCache = new Map<string, boolean>();

  constructor(
    @InjectRepository(QueueConfig)
    private readonly queueConfigRepository: Repository<QueueConfig>,
  ) {}

  /**
   * 应用启动时初始化配置
   */
  async onApplicationBootstrap(): Promise<void> {
    await this.initializeDefaultConfigs();
    await this.refreshConfigCache();
  }

  /**
   * 检查指定队列任务是否启用
   * @param queueName 队列名称
   * @param jobType 任务类型
   * @returns 是否启用
   */
  async isQueueJobEnabled(queueName: string, jobType: string): Promise<boolean> {
    const cacheKey = `${queueName}:${jobType}`;
    
    // 先从缓存中查找
    if (this.configCache.has(cacheKey)) {
      return this.configCache.get(cacheKey);
    }

    // 缓存中没有则从数据库查询
    const config = await this.queueConfigRepository.findOne({
      where: { queueName, jobType }
    });

    const isEnabled = config ? config.isEnabled === 1 : true; // 默认启用
    this.configCache.set(cacheKey, isEnabled);
    
    return isEnabled;
  }

  /**
   * 创建队列配置
   * @param createDto 创建配置DTO
   */
  async create(createDto: CreateQueueConfigDto): Promise<QueueConfig> {
    const config = this.queueConfigRepository.create(createDto);
    const savedConfig = await this.queueConfigRepository.save(config);
    
    // 更新缓存
    const cacheKey = `${createDto.queueName}:${createDto.jobType}`;
    this.configCache.set(cacheKey, createDto.isEnabled === 1);
    
    this.logger.log(`🔧 [队列配置] 创建配置: ${createDto.queueName}:${createDto.jobType} - 状态: ${createDto.isEnabled === 1 ? '启用' : '禁用'}`);
    
    return savedConfig;
  }

  /**
   * 获取所有队列配置
   */
  async findAll(): Promise<QueueConfig[]> {
    return await this.queueConfigRepository.find({
      order: { category: 'ASC', queueName: 'ASC', jobType: 'ASC' }
    });
  }

  /**
   * 根据ID获取队列配置
   * @param id 配置ID
   */
  async findOne(id: number): Promise<QueueConfig> {
    return await this.queueConfigRepository.findOne({ where: { id } });
  }

  /**
   * 根据分类获取队列配置
   * @param category 分类
   */
  async findByCategory(category: string): Promise<QueueConfig[]> {
    return await this.queueConfigRepository.find({
      where: { category },
      order: { queueName: 'ASC', jobType: 'ASC' }
    });
  }

  /**
   * 更新队列配置
   * @param id 配置ID
   * @param updateDto 更新配置DTO
   */
  async update(id: number, updateDto: UpdateQueueConfigDto): Promise<QueueConfig> {
    await this.queueConfigRepository.update(id, updateDto);
    const updatedConfig = await this.findOne(id);
    
    if (updatedConfig) {
      // 更新缓存
      const cacheKey = `${updatedConfig.queueName}:${updatedConfig.jobType}`;
      this.configCache.set(cacheKey, updatedConfig.isEnabled === 1);
      
      this.logger.log(`🔧 [队列配置] 更新配置: ${updatedConfig.queueName}:${updatedConfig.jobType} - 状态: ${updatedConfig.isEnabled === 1 ? '启用' : '禁用'}`);
    }
    
    return updatedConfig;
  }

  /**
   * 批量更新队列配置状态
   * @param batchUpdateDto 批量更新DTO
   */
  async batchUpdate(batchUpdateDto: BatchUpdateQueueConfigDto): Promise<void> {
    const whereCondition = batchUpdateDto.category 
      ? { category: batchUpdateDto.category }
      : {};

    await this.queueConfigRepository.update(whereCondition, {
      isEnabled: batchUpdateDto.isEnabled
    });

    // 刷新缓存
    await this.refreshConfigCache();
    
    this.logger.log(`🔧 [队列配置] 批量更新配置状态: ${batchUpdateDto.category || '全部'} - 状态: ${batchUpdateDto.isEnabled === 1 ? '启用' : '禁用'}`);
  }

  /**
   * 删除队列配置
   * @param id 配置ID
   */
  async remove(id: number): Promise<void> {
    const config = await this.findOne(id);
    if (config) {
      await this.queueConfigRepository.delete(id);
      
      // 从缓存中删除
      const cacheKey = `${config.queueName}:${config.jobType}`;
      this.configCache.delete(cacheKey);
      
      this.logger.log(`🔧 [队列配置] 删除配置: ${config.queueName}:${config.jobType}`);
    }
  }

  /**
   * 刷新配置缓存
   */
  async refreshConfigCache(): Promise<void> {
    this.configCache.clear();
    const configs = await this.findAll();
    
    for (const config of configs) {
      const cacheKey = `${config.queueName}:${config.jobType}`;
      this.configCache.set(cacheKey, config.isEnabled === 1);
    }
    
    this.logger.log(`🔧 [队列配置] 缓存已刷新，共加载 ${configs.length} 个配置项`);
  }

  /**
   * 初始化默认配置
   */
  private async initializeDefaultConfigs(): Promise<void> {
    const queueNames = getQueueNames();
    
    const defaultConfigs = [
      // 订单同步相关
      {
        queueName: queueNames.ORDER_SYNC,
        jobType: JOB_TYPES.SYNC_ORDER_DATA,
        isEnabled: 1,
        description: '订单数据同步任务',
        category: 'order_sync'
      },
      // 健康记录处理相关
      {
        queueName: queueNames.HEALTH_RECORD_PROCESSING,
        jobType: JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD,
        isEnabled: 1,
        description: '订单健康记录处理任务',
        category: 'health_record'
      },
      // 随访任务生成相关
      {
        queueName: queueNames.FOLLOWUP_TASK_GENERATION,
        jobType: JOB_TYPES.GENERATE_FOLLOWUP_TASK,
        isEnabled: 1,
        description: '随访任务生成任务',
        category: 'followup_task'
      },
      // 随访复查任务相关
      {
        queueName: queueNames.RECHECK_FOLLOWUP_TASK,
        jobType: JOB_TYPES.PROCESS_RECHECK_FOLLOWUP_TASK,
        isEnabled: 1,
        description: '随访复查任务处理',
        category: 'followup_task'
      }
    ];

    for (const configData of defaultConfigs) {
      const existing = await this.queueConfigRepository.findOne({
        where: { 
          queueName: configData.queueName, 
          jobType: configData.jobType 
        }
      });

      if (!existing) {
        const config = this.queueConfigRepository.create(configData);
        await this.queueConfigRepository.save(config);
        this.logger.log(`🔧 [队列配置] 初始化默认配置: ${configData.queueName}:${configData.jobType}`);
      }
    }
  }
}
