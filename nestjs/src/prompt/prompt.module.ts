import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prompt } from './entities/prompt.entity';
import { PromptService } from './prompt.service';
import { PromptController } from './prompt.controller';
import { User } from '../user/entities/user.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Prompt, User, AdviceModule, AdviceType])
  ],
  controllers: [PromptController],
  providers: [PromptService],
  exports: [PromptService]
})
export class PromptModule {}
