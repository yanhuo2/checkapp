import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { ReviewService } from './review.service';
import { Review } from './entities/review.entity';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get()
  async findAll(): Promise<Review[]> {
    return this.reviewService.findAll();
  }

  @Get(':reviewId')
  async getReviewByReviewId(@Param('reviewId') reviewId: string): Promise<Review> {
    return this.reviewService.getReviewByReviewId(reviewId);
  }

  @Post()
  async createReview(
    @Body('orderId') orderId: string,
    @Body('reviewId') reviewId: string,
    @Body('reportURL') reportURL: string
  ): Promise<Review> {
    return this.reviewService.createReview(orderId, reviewId, reportURL);
  }

  @Put(':reviewId')
  async updateReview(
    @Param('reviewId') reviewId: string,
    @Body('orderId') orderId: string,
    @Body('reportURL') reportURL: string
  ): Promise<number> {
    return this.reviewService.updateReview(reviewId, orderId, reportURL);
  }
}
