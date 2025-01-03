import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async createReview(orderId: string, reviewId: string, reportURL: string): Promise<Review> {
    const review = new Review();
    review.orderId = orderId;
    review.reviewId = reviewId;
    review.reportURL = reportURL;
    return this.reviewRepository.save(review);
  }

  async updateReview(reviewId: string, orderId: string, reportURL: string): Promise<number> {
    const result = await this.reviewRepository.update(
      { reviewId },
      { orderId, reportURL }
    );
    return result.affected;
  }

  async getReviewByReviewId(reviewId: string): Promise<Review> {
    return this.reviewRepository.findOne({ where: { reviewId } });
  }

  async findAll(): Promise<Review[]> {
    return this.reviewRepository.find();
  }
}
