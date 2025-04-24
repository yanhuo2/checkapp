import { Test, TestingModule } from '@nestjs/testing';
import { CheckinTypeController } from './checkin-type.controller';
import { CheckinTypeService } from './checkin-type.service';
import { CheckinType } from './entities/checkin-type.entity';

describe('CheckinTypeController', () => {
  let controller: CheckinTypeController;
  let service: CheckinTypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckinTypeController],
      providers: [
        {
          provide: CheckinTypeService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CheckinTypeController>(CheckinTypeController);
    service = module.get<CheckinTypeService>(CheckinTypeService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new checkin type', async () => {
      const createCheckinTypeDto: Partial<CheckinType> = { name: 'Walking' };
      const mockCheckinType: CheckinType = {
        id: 1,
        name: 'Walking',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(service, 'create').mockResolvedValue(mockCheckinType);

      expect(await controller.create(createCheckinTypeDto)).toBe(
        mockCheckinType,
      );
      expect(service.create).toHaveBeenCalledWith(createCheckinTypeDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of checkin types', async () => {
      const mockCheckinTypes: CheckinType[] = [
        { id: 1, name: 'Walking', checkinGoals: [], checkinRecords: [] },
        { id: 2, name: 'Running', checkinGoals: [], checkinRecords: [] },
      ];

      jest.spyOn(service, 'findAll').mockResolvedValue(mockCheckinTypes);

      expect(await controller.findAll()).toBe(mockCheckinTypes);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single checkin type', async () => {
      const mockCheckinType: CheckinType = {
        id: 1,
        name: 'Walking',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(service, 'findOne').mockResolvedValue(mockCheckinType);

      expect(await controller.findOne('1')).toBe(mockCheckinType);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('remove', () => {
    it('should remove a checkin type', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);

      expect(await controller.remove('1')).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
