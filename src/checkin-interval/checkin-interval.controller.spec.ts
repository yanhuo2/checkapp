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
            findAll: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CheckinIntervalController>(
      CheckinIntervalController,
    );
    service = module.get<CheckinIntervalService>(CheckinIntervalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of checkin intervals', async () => {
      const mockCheckinIntervals: CheckinInterval[] = [
        { id: 1, name: 'Daily', checkinGoals: [] },
        { id: 2, name: 'Weekly', checkinGoals: [] },
      ];

      jest.spyOn(service, 'findAll').mockResolvedValue(mockCheckinIntervals);

      expect(await controller.findAll()).toBe(mockCheckinIntervals);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single checkin interval', async () => {
      const mockCheckinInterval: CheckinInterval = {
        id: 1,
        name: 'Daily',
        checkinGoals: [],
      };

      jest.spyOn(service, 'findOne').mockResolvedValue(mockCheckinInterval);

      expect(await controller.findOne('1')).toBe(mockCheckinInterval);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('remove', () => {
    it('should remove a checkin interval', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);

      expect(await controller.remove('1')).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
