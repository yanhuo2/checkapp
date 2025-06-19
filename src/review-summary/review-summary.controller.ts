import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReviewSummaryService } from './review-summary.service';
import { ReviewSummary } from './entities/review-summary.entity';

@ApiTags('review-summary')
@Controller('api/review-summary')
export class ReviewSummaryController {
  constructor(private readonly reviewSummaryService: ReviewSummaryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review summary' })
  @ApiResponse({
    status: 201,
    description: 'Review summary created successfully',
  })
  async save(@Body() body: { reviewId: number; summaryID: number }) {
    return this.reviewSummaryService.save(body.reviewId, body.summaryID);
  }

  @Get(':reviewId/:summaryId')
  @ApiOperation({ summary: 'Get a review summary by review ID and summary ID' })
  @ApiResponse({ status: 200, description: 'Return a review summary' })
  async getReviewSummaryByReviewAndSummary(
    @Param('reviewId') reviewId: string,
    @Param('summaryId') summaryId: string,
  ): Promise<ReviewSummary | null> {
    return this.reviewSummaryService.getReviewSummaryByReviewAndSummary(
      parseInt(reviewId, 10),
      parseInt(summaryId, 10),
    );
  }
}
