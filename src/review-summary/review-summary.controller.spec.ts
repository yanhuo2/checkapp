import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewSummary } from './entities/review-summary.entity';
import { ReviewSummaryService } from './review-summary.service';
import { ReviewSummaryController } from './review-summary.controller';

describe('ReviewSummaryController', () => {
  let controller: ReviewSummaryController;
  let service: ReviewSummaryService;
  let repository: jest.Mocked<Repository<ReviewSummary>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReviewSummaryController],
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

    controller = module.get<ReviewSummaryController>(ReviewSummaryController);
    service = module.get<ReviewSummaryService>(ReviewSummaryService);
    repository = module.get(
      getRepositoryToken(ReviewSummaryEntity),
    ) as jest.Mocked<Repository<ReviewSummaryEntity>>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new review summary', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';
      const mockReviewSummary = {
        id: 1,
        ReviewID: reviewId,
        SummaryID: summaryID,
      };

      jest.spyOn(service, 'save').mockResolvedValue(1);

      const result = await controller.create({ reviewId, summaryID });
      expect(result).toBe(1);
      expect(service.save).toHaveBeenCalledWith(reviewId, summaryID);
    });

    it('should not create a duplicate review summary', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';

      jest.spyOn(service, 'save').mockResolvedValue(undefined);

      const result = await controller.create({ reviewId, summaryID });
      expect(result).toBeUndefined();
      expect(service.save).toHaveBeenCalledWith(reviewId, summaryID);
    });
  });

  describe('findOne', () => {
    it('should return a review summary by reviewId and summaryID', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';
      const mockReviewSummary = {
        id: 1,
        ReviewID: reviewId,
        SummaryID: summaryID,
      };

      jest
        .spyOn(service, 'getReviewSummaryByReviewAndSummary')
        .mockResolvedValue(mockReviewSummary);

      const result = await controller.findOne(reviewId, summaryID);
      expect(result).toEqual(mockReviewSummary);
      expect(service.getReviewSummaryByReviewAndSummary).toHaveBeenCalledWith(
        reviewId,
        summaryID,
      );
    });

    it('should return null if no review summary is found', async () => {
      const reviewId = 1;
      const summaryID = 'summary1';

      jest
        .spyOn(service, 'getReviewSummaryByReviewAndSummary')
        .mockResolvedValue(null);

      const result = await controller.findOne(reviewId, summaryID);
      expect(result).toBeNull();
      expect(service.getReviewSummaryByReviewAndSummary).toHaveBeenCalledWith(
        reviewId,
        summaryID,
      );
    });
  });
});
