import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiScriptConfigService } from './ai-script-config.service';
import { AiScriptConfigController } from './ai-script-config.controller';
import { AiScriptConfig } from './entities/ai-script-config.entity';

/**
 * AI话术配置模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([AiScriptConfig])],
  controllers: [AiScriptConfigController],
  providers: [AiScriptConfigService],
  exports: [AiScriptConfigService],
})
export class AiScriptConfigModule {}
