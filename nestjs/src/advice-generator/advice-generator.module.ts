import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceGeneratorService } from './advice-generator.service';
import { AdviceGeneratorController } from './advice-generator.controller';
import { Advice } from '../advice/entities/advice.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Advice,
      Review,
      ReviewSummary,
      SummaryEntity
    ])
  ],
  controllers: [AdviceGeneratorController],
  providers: [AdviceGeneratorService],
  exports: [AdviceGeneratorService]
})
export class AdviceGeneratorModule {} 