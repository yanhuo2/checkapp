import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinIntervalService } from './checkin-interval.service';
import { CheckinInterval } from './entities/checkin-interval.entity';

describe('CheckinIntervalService', () => {
  let service: CheckinIntervalService;
  let repository: Repository<CheckinInterval>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckinIntervalService,
        {
          provide: getRepositoryToken(CheckinInterval),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CheckinIntervalService>(CheckinIntervalService);
    repository = module.get<Repository<CheckinInterval>>(
      getRepositoryToken(CheckinInterval),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Removed create test as it does not exist in CheckinIntervalService

  describe('findAll', () => {
    it('should return an array of checkin intervals', async () => {
      const mockCheckinIntervals: CheckinInterval[] = [
        { id: 1, name: 'Daily', checkinGoals: [] },
        { id: 2, name: 'Weekly', checkinGoals: [] },
      ];

      jest.spyOn(repository, 'find').mockResolvedValue(mockCheckinIntervals);

      expect(await service.findAll()).toBe(mockCheckinIntervals);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single checkin interval', async () => {
      const mockCheckinInterval: CheckinInterval = {
        id: 1,
        name: 'Daily',
        checkinGoals: [],
      };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockCheckinInterval);

      expect(await service.findOne(1)).toBe(mockCheckinInterval);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });

  describe('remove', () => {
    it('should remove a checkin interval', async () => {
      jest
        .spyOn(repository, 'delete')
        .mockResolvedValue({ affected: 1, raw: [] });

      expect(await service.remove(1)).toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith(1);
    });
  });
});
