import { Test, TestingModule } from '@nestjs/testing';
import { CheckinIntervalService } from './checkin-interval.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CheckinInterval } from './entities/checkin-interval.entity';

describe('CheckinIntervalService', () => {
  let service: CheckinIntervalService;
  let repositoryMock;

  beforeEach(async () => {
    repositoryMock = {
      find: jest.fn(),
      findOne: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckinIntervalService,
        {
          provide: getRepositoryToken(CheckinInterval),
          useValue: repositoryMock,
        },
      ],
    }).compile();

    service = module.get<CheckinIntervalService>(CheckinIntervalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of checkin intervals', async () => {
      const result = [];
      repositoryMock.find.mockResolvedValue(result);
      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single checkin interval', async () => {
      const result = {} as CheckinInterval;
      repositoryMock.findOne.mockResolvedValue(result);
      expect(await service.findOne(1)).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove a checkin interval', async () => {
      await service.remove(1);
      expect(repositoryMock.delete).toHaveBeenCalledWith(1);
    });
  });
});
