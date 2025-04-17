import { Test, TestingModule } from '@nestjs/testing';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { Review } from './entities/review.entity';

describe('ReviewController', () => {
  let controller: ReviewController;
  let service: ReviewService;

  const mockReview: Review = {
    id: 1,
    orderId: '1',
    reviewId: '1',
    reportURL: 'url',
    order: null,
    user: {
      id: 1,
      username: 'test',
      password: 'test',
      name: 'test',
      phone: '123',
      groupId: 1,
      campusId: 1,
      departmentId: 1,
      positionId: 1,
      enable: true,
      assignedAdvices: [],
      givenAdvices: [],
      reviews: [],
      prompts: [],
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReviewController],
      providers: [
        {
          provide: ReviewService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([mockReview]),
            createReview: jest.fn().mockResolvedValue(mockReview),
            updateReview: jest.fn().mockResolvedValue(1),
            getReviewByReviewId: jest.fn().mockResolvedValue(mockReview),
          },
        },
      ],
    }).compile();

    controller = module.get<ReviewController>(ReviewController);
    service = module.get<ReviewService>(ReviewService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of reviews', async () => {
      expect(await controller.findAll()).toEqual([mockReview]);
    });
  });

  describe('createReview', () => {
    it('should create a new review', async () => {
      const result = await controller.createReview('1', '1', 'url');
      expect(result).toEqual(mockReview);
    });
  });

  describe('updateReview', () => {
    it('should update an existing review', async () => {
      const result = await controller.updateReview('1', '1', 'new-url');
      expect(result).toBe(1);
    });
  });

  describe('getReviewByReviewId', () => {
    it('should return a review by reviewId', async () => {
      const result = await controller.getReviewByReviewId('1');
      expect(result).toEqual(mockReview);
    });
  });
});
