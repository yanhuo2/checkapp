import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { ReviewSummaryModule } from '../review-summary/review-summary.module';
import { Advice } from './entities/advice.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Advice, AdviceModuleEntity]),
    ReviewSummaryModule
  ],
  controllers: [AdviceController],
  providers: [AdviceService],
})
export class AdviceModule {}
