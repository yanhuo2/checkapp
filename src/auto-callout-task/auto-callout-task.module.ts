import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutoCalloutTaskController } from './controllers/auto-callout-task.controller';
import { AutoCalloutTaskService } from './services/auto-callout-task.service';
import { AutoCalloutTask } from './entities/auto-callout-task.entity';
import { AutoCalloutTaskDetail } from './entities/auto-callout-task-detail.entity';
import { TcccModule } from '../tccc/tccc.module';
import { AiAgentConfigModule } from '../ai-agent-config/ai-agent-config.module';
import { TcccGetRecordModule } from '../tccc-get-record/tccc-get-record.module';

/**
 * 自动外呼任务模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AutoCalloutTask, AutoCalloutTaskDetail]),
    TcccModule,
    AiAgentConfigModule,
    TcccGetRecordModule,
  ],
  controllers: [AutoCalloutTaskController],
  providers: [AutoCalloutTaskService],
  exports: [AutoCalloutTaskService],
})
export class AutoCalloutTaskModule {}

