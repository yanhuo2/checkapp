import { Test, TestingModule } from '@nestjs/testing';
import { ReviewService } from './review.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';

describe('ReviewService', () => {
  let service: ReviewService;
  let repository: Repository<Review>;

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
      providers: [
        ReviewService,
        {
          provide: getRepositoryToken(Review),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ReviewService>(ReviewService);
    repository = module.get<Repository<Review>>(getRepositoryToken(Review));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of reviews', async () => {
      jest.spyOn(repository, 'find').mockResolvedValue([mockReview]);
      expect(await service.findAll()).toEqual([mockReview]);
    });
  });

  describe('createReview', () => {
    it('should create a new review', async () => {
      jest.spyOn(repository, 'save').mockResolvedValue(mockReview);
      const result = await service.createReview('1', '1', 'url');
      expect(result).toEqual(mockReview);
      expect(repository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: '1',
          reviewId: '1',
          reportURL: 'url',
        }),
      );
    });
  });

  describe('updateReview', () => {
    it('should update an existing review', async () => {
      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 1 } as any);
      const result = await service.updateReview('1', '1', 'new-url');
      expect(result).toBe(1);
      expect(repository.update).toHaveBeenCalledWith(
        { reviewId: '1' },
        { orderId: '1', reportURL: 'new-url' },
      );
    });
  });

  describe('getReviewByReviewId', () => {
    it('should return a review by reviewId', async () => {
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockReview);
      const result = await service.getReviewByReviewId('1');
      expect(result).toEqual(mockReview);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { reviewId: '1' },
      });
    });
  });
});
