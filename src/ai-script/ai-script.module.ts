import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiScriptController } from './controllers/ai-script.controller';
import { AiScriptService } from './services/ai-script.service';
import { AiScriptRecord } from './entities/ai-script-record.entity';
import { FollowupTaskDict } from './entities/followup-task-dict.entity';

/**
 * AI话术模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AiScriptRecord, FollowupTaskDict]),
  ],
  controllers: [AiScriptController],
  providers: [AiScriptService],
  exports: [AiScriptService],
})
export class AiScriptModule {}
