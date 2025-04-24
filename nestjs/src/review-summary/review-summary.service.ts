import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewSummary } from './entities/review-summary.entity';

@Injectable()
export class ReviewSummaryService {
  constructor(
    @InjectRepository(ReviewSummary)
    private reviewSummaryRepository: Repository<ReviewSummary>,
  ) {}

  async save(reviewId: string, summaryId: string): Promise<number | void> {
    const existingRecord = await this.reviewSummaryRepository.findOne({
      where: { ReviewID: reviewId, SummaryID: summaryId },
    });

    if (existingRecord) {
      return;
    }

    const newRecord = this.reviewSummaryRepository.create({
      ReviewID: reviewId,
      SummaryID: summaryId,
    });

    const result = await this.reviewSummaryRepository.save(newRecord);
    return result.ID;
  }

  async getReviewSummaryByReviewAndSummary(
    reviewId: string,
    summaryId: string,
  ): Promise<ReviewSummary | null> {
    return this.reviewSummaryRepository.findOne({
      where: { ReviewID: reviewId, SummaryID: summaryId },
    });
  }
}
