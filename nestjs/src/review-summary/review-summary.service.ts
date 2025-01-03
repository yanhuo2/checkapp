import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewSummaryEntity } from './entities/review-summary.entity';

@Injectable()
export class ReviewSummaryService {
  constructor(
    @InjectRepository(ReviewSummaryEntity)
    private reviewSummaryRepository: Repository<ReviewSummaryEntity>,
  ) {}

  async save(reviewId: number, summaryID: string): Promise<number | void> {
    const existingRecord = await this.reviewSummaryRepository.findOne({
      where: { ReviewID: reviewId, SummaryID: summaryID },
    });

    if (existingRecord) {
      return;
    }

    const newRecord = this.reviewSummaryRepository.create({
      ReviewID: reviewId,
      SummaryID: summaryID,
    });

    const result = await this.reviewSummaryRepository.save(newRecord);
    return result.id;
  }

  async getReviewSummaryByReviewAndSummary(reviewId: number, summaryID: string): Promise<ReviewSummaryEntity | null> {
    return this.reviewSummaryRepository.findOne({
      where: { ReviewID: reviewId, SummaryID: summaryID },
    });
  }
}
