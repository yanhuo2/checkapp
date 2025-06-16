import { Test, TestingModule } from '@nestjs/testing';
import { AdviceModuleAdviceTypeController } from './advice-module-advice-type.controller';
import { AdviceModuleAdviceTypeService } from './advice-module-advice-type.service';

describe('AdviceModuleAdviceTypeController', () => {
  let controller: AdviceModuleAdviceTypeController;
  let service: AdviceModuleAdviceTypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdviceModuleAdviceTypeController],
      providers: [
        {
          provide: AdviceModuleAdviceTypeService,
          useValue: {
            findAll: jest.fn(),
            findByAdviceModuleId: jest.fn(),
            create: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AdviceModuleAdviceTypeController>(
      AdviceModuleAdviceTypeController,
    );
    service = module.get<AdviceModuleAdviceTypeService>(
      AdviceModuleAdviceTypeService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should call service.findAll', async () => {
      await controller.findAll();
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findByAdviceModuleId', () => {
    it('should call service.findByAdviceModuleId with correct params', async () => {
      const adviceModuleId = '1';
      await controller.findByAdviceModuleId(adviceModuleId);
      expect(service.findByAdviceModuleId).toHaveBeenCalledWith(
        parseInt(adviceModuleId),
      );
    });
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const createDto = { adviceModuleId: 1, adviceTypeId: 2 };
      await controller.create(createDto);
      expect(service.create).toHaveBeenCalledWith(
        createDto.adviceModuleId,
        createDto.adviceTypeId,
      );
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with correct params', async () => {
      const adviceModuleId = '1';
      const adviceTypeId = '2';
      await controller.findOne(adviceModuleId, adviceTypeId);
      expect(service.findOne).toHaveBeenCalledWith(
        parseInt(adviceModuleId),
        parseInt(adviceTypeId),
      );
    });
  });

  describe('update', () => {
    it('should call service.update with correct params', async () => {
      const adviceModuleId = '1';
      const adviceTypeId = '2';
      const updateDto = { newAdviceTypeId: 3 };
      await controller.update(adviceModuleId, adviceTypeId, updateDto);
      expect(service.update).toHaveBeenCalledWith(
        parseInt(adviceModuleId),
        parseInt(adviceTypeId),
        updateDto.newAdviceTypeId,
      );
    });
  });

  describe('remove', () => {
    it('should call service.remove with correct params', async () => {
      const adviceModuleId = '1';
      const adviceTypeId = '2';
      await controller.remove(adviceModuleId, adviceTypeId);
      expect(service.remove).toHaveBeenCalledWith(
        parseInt(adviceModuleId),
        parseInt(adviceTypeId),
      );
    });
  });
});
