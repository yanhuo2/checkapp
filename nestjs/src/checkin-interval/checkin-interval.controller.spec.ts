import { Test, TestingModule } from '@nestjs/testing';
import { CheckinIntervalController } from './checkin-interval.controller';
import { CheckinIntervalService } from './checkin-interval.service';
import { CheckinInterval } from './entities/checkin-interval.entity';

describe('CheckinIntervalController', () => {
  let controller: CheckinIntervalController;
  let service: CheckinIntervalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckinIntervalController],
      providers: [
        {
          provide: CheckinIntervalService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({}),
            remove: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = module.get<CheckinIntervalController>(CheckinIntervalController);
    service = module.get<CheckinIntervalService>(CheckinIntervalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of checkin intervals', async () => {
      const result = [];
      jest.spyOn(service, 'findAll').mockResolvedValue(result);
      expect(await controller.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single checkin interval', async () => {
      const result = {} as CheckinInterval;
      jest.spyOn(service, 'findOne').mockResolvedValue(result);
      expect(await controller.findOne('1')).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove a checkin interval', async () => {
      await controller.remove('1');
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
