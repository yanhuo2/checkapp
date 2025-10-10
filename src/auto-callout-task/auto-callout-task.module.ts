import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutoCalloutTask } from './entities/auto-callout-task.entity';
import { AutoCalloutTaskService } from './services/auto-callout-task.service';
import { AutoCalloutTaskController } from './controllers/auto-callout-task.controller';
import { TcccModule } from '../tccc/tccc.module';

/**
 * 自动外呼任务模块
 * 提供自动外呼任务的管理功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AutoCalloutTask]),
    TcccModule, // 导入TCCC模块以使用TcccService
  ],
  controllers: [AutoCalloutTaskController],
  providers: [AutoCalloutTaskService],
  exports: [AutoCalloutTaskService],
})
export class AutoCalloutTaskModule {}

