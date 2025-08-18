import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { AiScriptController } from './controllers/ai-script.controller';
import { AiScriptService } from './services/ai-script.service';
import { AiScriptRecord } from './entities/ai-script-record.entity';
import { FollowupTaskDict } from './entities/followup-task-dict.entity';
import { DifyApiService } from '../order/dify-api.service';
import { HealthRecordModule } from '../health-record/health-record.module';
import { OrderModule } from '../order/order.module';

/**
 * AI话术模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AiScriptRecord, FollowupTaskDict]),
    HttpModule,
    HealthRecordModule, // 导入 HealthRecordModule 以使用 HealthRecordService
    OrderModule, // 导入 OrderModule 以使用 OrderService
  ],
  controllers: [AiScriptController],
  providers: [AiScriptService, DifyApiService],
  exports: [AiScriptService],
})
export class AiScriptModule {}
