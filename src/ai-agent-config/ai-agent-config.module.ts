import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiAgentConfigController } from './ai-agent-config.controller';
import { AiAgentConfigService } from './ai-agent-config.service';
import { AiAgentConfig } from './entities/ai-agent-config.entity';

/**
 * AI智能体配置模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([AiAgentConfig])],
  controllers: [AiAgentConfigController],
  providers: [AiAgentConfigService],
  exports: [AiAgentConfigService],
})
export class AiAgentConfigModule {}

