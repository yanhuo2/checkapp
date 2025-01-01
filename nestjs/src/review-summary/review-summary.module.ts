import { Module } from '@nestjs/common';
import { ReviewSummaryController } from './review-summary.controller';
import { ReviewSummaryService } from './review-summary.service';

@Module({
  controllers: [ReviewSummaryController],
  providers: [ReviewSummaryService]
})
export class ReviewSummaryModule {}
