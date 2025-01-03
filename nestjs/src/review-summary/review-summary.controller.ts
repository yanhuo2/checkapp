import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ReviewSummaryService } from './review-summary.service';

@Controller('api/review-summary')
export class ReviewSummaryController {
  constructor(private readonly reviewSummaryService: ReviewSummaryService) {}

  @Post()
  async create(@Body() body: { reviewId: number; summaryID: string }) {
    return this.reviewSummaryService.save(body.reviewId, body.summaryID);
  }

  @Get(':reviewId/:summaryID')
  async findOne(@Param('reviewId') reviewId: number, @Param('summaryID') summaryID: string) {
    return this.reviewSummaryService.getReviewSummaryByReviewAndSummary(reviewId, summaryID);
  }
}
