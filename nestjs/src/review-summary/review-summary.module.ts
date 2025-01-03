import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewSummaryEntity } from './entities/review-summary.entity';
import { ReviewSummaryService } from './review-summary.service';
import { ReviewSummaryController } from './review-summary.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ReviewSummaryEntity])],
  providers: [ReviewSummaryService],
  controllers: [ReviewSummaryController],
  exports: [ReviewSummaryService],
})
export class ReviewSummaryModule {}
