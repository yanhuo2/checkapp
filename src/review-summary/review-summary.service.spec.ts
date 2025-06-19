import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewSummary } from './entities/review-summary.entity';
import { ReviewSummaryService } from './review-summary.service';

describe('ReviewSummaryService', () => {
  let service: ReviewSummaryService;
  let repository: jest.Mocked<Repository<ReviewSummary>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewSummaryService,
        {
          provide: getRepositoryToken(ReviewSummary),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ReviewSummaryService>(ReviewSummaryService);
    repository = module.get(getRepositoryToken(ReviewSummary)) as jest.Mocked<
      Repository<ReviewSummary>
    >;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('save', () => {
    it('should save a new review summary', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';
      const mockReviewSummary = {
        id: 1,
        ReviewID: reviewId,
        SummaryID: summaryID,
      };

      repository.findOne.mockResolvedValueOnce(null);
      repository.create.mockReturnValue(mockReviewSummary);
      repository.save.mockResolvedValue(mockReviewSummary);

      const result = await service.save(reviewId, summaryID);
      expect(result).toBe(1);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { ReviewID: reviewId, SummaryID: summaryID },
      });
      expect(repository.create).toHaveBeenCalledWith({
        ReviewID: reviewId,
        SummaryID: summaryID,
      });
      expect(repository.save).toHaveBeenCalledWith(mockReviewSummary);
    });

    it('should not save a duplicate review summary', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';
      const mockReviewSummary = {
        id: 1,
        ReviewID: reviewId,
        SummaryID: summaryID,
      };

      repository.findOne.mockResolvedValueOnce(mockReviewSummary);

      const result = await service.save(reviewId, summaryID);
      expect(result).toBeUndefined();
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { ReviewID: reviewId, SummaryID: summaryID },
      });
      expect(repository.create).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('getReviewSummaryByReviewAndSummary', () => {
    it('should return a review summary by reviewId and summaryID', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';
      const mockReviewSummary = {
        id: 1,
        ReviewID: reviewId,
        SummaryID: summaryID,
      };

      repository.findOne.mockResolvedValueOnce(mockReviewSummary);

      const result = await service.getReviewSummaryByReviewAndSummary(
        reviewId,
        summaryID,
      );
      expect(result).toEqual(mockReviewSummary);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { ReviewID: reviewId, SummaryID: summaryID },
      });
    });

    it('should return null if no review summary is found', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';

      repository.findOne.mockResolvedValueOnce(null);

      const result = await service.getReviewSummaryByReviewAndSummary(
        reviewId,
        summaryID,
      );
      expect(result).toBeNull();
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { ReviewID: reviewId, SummaryID: summaryID },
      });
    });
  });
});
