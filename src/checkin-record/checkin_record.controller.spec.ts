import { Test, TestingModule } from '@nestjs/testing';
import { CheckinRecordController } from './checkin_record.controller';
import { CheckinRecordService } from './checkin_record.service';

describe('CheckinRecordController', () => {
  let controller: CheckinRecordController;
  let service: CheckinRecordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckinRecordController],
      providers: [
        {
          provide: CheckinRecordService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            getByPhone: jest.fn(),
            updateQuantity: jest.fn(),
            findRecordByFields: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CheckinRecordController>(CheckinRecordController);
    service = module.get<CheckinRecordService>(CheckinRecordService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create', async () => {
      const dto = {
        phone: '1234567890',
        checkinTypeId: 1,
        quantity: 100,
        unitId: 1,
        completionTime: '2023-01-01',
      };
      await controller.create(dto);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll', async () => {
      await controller.findAll();
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call service.findOne', async () => {
      const id = '1';
      await controller.findOne(id);
      expect(service.findOne).toHaveBeenCalledWith(+id);
    });
  });

  describe('update', () => {
    it('should call service.update', async () => {
      const id = '1';
      const dto = { quantity: 200 };
      await controller.update(id, dto);
      expect(service.update).toHaveBeenCalledWith(+id, dto);
    });
  });

  describe('remove', () => {
    it('should call service.remove', async () => {
      const id = '1';
      await controller.remove(id);
      expect(service.remove).toHaveBeenCalledWith(+id);
    });
  });

  describe('getByPhone', () => {
    it('should call service.getByPhone', async () => {
      const phone = '1234567890';
      await controller.getByPhone(phone);
      expect(service.getByPhone).toHaveBeenCalledWith(phone);
    });
  });

  describe('updateQuantity', () => {
    it('should call service.updateQuantity with correct parameters', async () => {
      const id = '1';
      const quantity = 150;
      await controller.updateQuantity(id, quantity);
      expect(service.updateQuantity).toHaveBeenCalledWith(+id, quantity);
    });
  });

  describe('findRecordByFields', () => {
    it('should call service.findRecordByFields with correct parameters', async () => {
      const params = {
        phone: '1234567890',
        checkinTypeId: '1',
        unitId: '1',
        date: '2023-01-01',
      };
      await controller.findRecordByFields(
        params.phone,
        +params.checkinTypeId,
        +params.unitId,
        params.date,
      );
      expect(service.findRecordByFields).toHaveBeenCalledWith(
        params.phone,
        +params.checkinTypeId,
        +params.unitId,
        params.date,
      );
    });
  });
});
