import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AiScriptController } from './controllers/ai-script.controller';
import { AiScriptService } from './services/ai-script.service';
import { AiScriptRecord } from './entities/ai-script-record.entity';
import { FollowupTaskDict } from './entities/followup-task-dict.entity';
import { DifyModule } from '../dify/dify.module';
import { HealthRecordModule } from '../health-record/health-record.module';
import { OrderModule } from '../order/order.module';

/**
 * AI话术模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AiScriptRecord, FollowupTaskDict]),
    HttpModule,
    ConfigModule,
    forwardRef(() => HealthRecordModule), // 使用 forwardRef 避免循环依赖
    forwardRef(() => OrderModule), // 使用 forwardRef 避免循环依赖
    DifyModule,
  ],
  controllers: [AiScriptController],
  providers: [AiScriptService],
  exports: [AiScriptService],
})
export class AiScriptModule {}
