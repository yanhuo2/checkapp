import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueConfigService } from './queue-config.service';
import { QueueConfigController } from './queue-config.controller';
import { QueueConfig } from './entities/queue-config.entity';

/**
 * 队列配置模块
 * 提供队列任务启用/禁用管理功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([QueueConfig])
  ],
  controllers: [QueueConfigController],
  providers: [QueueConfigService],
  exports: [QueueConfigService] // 导出服务供其他模块使用
})
export class QueueConfigModule {}
