import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewSummary } from './entities/review-summary.entity';
import { ReviewSummaryService } from './review-summary.service';
import { ReviewSummaryController } from './review-summary.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ReviewSummary])],
  providers: [ReviewSummaryService],
  controllers: [ReviewSummaryController],
  exports: [ReviewSummaryService, TypeOrmModule],
})
export class ReviewSummaryModule {}
