import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete,
  Query,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { QueueConfigService } from './queue-config.service';
import { 
  CreateQueueConfigDto, 
  UpdateQueueConfigDto, 
  BatchUpdateQueueConfigDto,
  QueueConfigResponseDto
} from './dto/queue-config.dto';

/**
 * 队列配置控制器
 * 提供队列任务启用/禁用管理接口
 */
@Controller('queue-config')
export class QueueConfigController {
  constructor(private readonly queueConfigService: QueueConfigService) {}

  /**
   * 创建队列配置
   * @param createDto 创建配置DTO
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateQueueConfigDto): Promise<QueueConfigResponseDto> {
    return await this.queueConfigService.create(createDto);
  }

  /**
   * 获取所有队列配置
   * @param category 可选的分类过滤
   */
  @Get()
  async findAll(@Query('category') category?: string): Promise<QueueConfigResponseDto[]> {
    if (category) {
      return await this.queueConfigService.findByCategory(category);
    }
    return await this.queueConfigService.findAll();
  }

  /**
   * 根据ID获取队列配置
   * @param id 配置ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<QueueConfigResponseDto> {
    return await this.queueConfigService.findOne(+id);
  }

  /**
   * 检查指定队列任务是否启用
   * @param queueName 队列名称
   * @param jobType 任务类型
   */
  @Get('check/:queueName/:jobType')
  async checkEnabled(
    @Param('queueName') queueName: string,
    @Param('jobType') jobType: string
  ): Promise<{ enabled: boolean }> {
    const enabled = await this.queueConfigService.isQueueJobEnabled(queueName, jobType);
    return { enabled };
  }

  /**
   * 更新队列配置
   * @param id 配置ID
   * @param updateDto 更新配置DTO
   */
  @Patch(':id')
  async update(
    @Param('id') id: string, 
    @Body() updateDto: UpdateQueueConfigDto
  ): Promise<QueueConfigResponseDto> {
    return await this.queueConfigService.update(+id, updateDto);
  }

  /**
   * 批量更新队列配置状态
   * @param batchUpdateDto 批量更新DTO
   */
  @Patch()
  @HttpCode(HttpStatus.OK)
  async batchUpdate(@Body() batchUpdateDto: BatchUpdateQueueConfigDto): Promise<{ message: string }> {
    await this.queueConfigService.batchUpdate(batchUpdateDto);
    return { message: '批量更新成功' };
  }

  /**
   * 删除队列配置
   * @param id 配置ID
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.queueConfigService.remove(+id);
  }

  /**
   * 刷新配置缓存
   */
  @Post('refresh-cache')
  @HttpCode(HttpStatus.OK)
  async refreshCache(): Promise<{ message: string }> {
    await this.queueConfigService.refreshConfigCache();
    return { message: '缓存刷新成功' };
  }
}
