import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScriptPromptTemplateService } from './script-prompt-template.service';
import { ScriptPromptTemplateController } from './script-prompt-template.controller';
import { ScriptPromptTemplate } from './entities/script-prompt-template.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ScriptPromptTemplate])],
  controllers: [ScriptPromptTemplateController],
  providers: [ScriptPromptTemplateService],
  exports: [ScriptPromptTemplateService],
})
export class ScriptPromptTemplateModule {}
