import { Test, TestingModule } from '@nestjs/testing';
import { AdviceTypeController } from './advice-type.controller';
import { AdviceTypeService } from './advice-type.service';
import { AdviceType } from './entities/advice-type.entity';

describe('AdviceTypeController', () => {
  let controller: AdviceTypeController;
  let service: AdviceTypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdviceTypeController],
      providers: [
        {
          provide: AdviceTypeService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({}),
            create: jest.fn().mockResolvedValue({}),
            update: jest.fn().mockResolvedValue({}),
            remove: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = module.get<AdviceTypeController>(AdviceTypeController);
    service = module.get<AdviceTypeService>(AdviceTypeService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of advice types', async () => {
      const result: AdviceType[] = [
        {
          id: 1,
          name: 'Test Advice Type',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
      ];
      jest.spyOn(service, 'findAll').mockResolvedValue(result);
      expect(await controller.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice type', async () => {
      const result: AdviceType = {
        id: 1,
        name: 'Test Advice Type',
        advices: [],
        adviceModules: [],
        prompts: [],
      };
      jest.spyOn(service, 'findOne').mockResolvedValue(result);
      expect(await controller.findOne(1)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice type', async () => {
      const result: AdviceType = {
        id: 1,
        name: 'Updated Advice Type',
        advices: [],
        adviceModules: [],
        prompts: [],
      };
      jest.spyOn(service, 'create').mockResolvedValue(result);
      expect(await controller.create({})).toBe(result);
    });
  });

  describe('update', () => {
    it('should update an existing advice type', async () => {
      const result: AdviceType = {
        id: 1,
        name: 'Updated Advice Type',
        advices: [],
        adviceModules: [],
        prompts: [],
      };
      jest.spyOn(service, 'update').mockResolvedValue(result);
      expect(await controller.update(1, {})).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove an advice type', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);
      expect(await controller.remove(1)).toBeUndefined();
    });
  });
});
