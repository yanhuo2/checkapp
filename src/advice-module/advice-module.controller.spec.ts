import { Test, TestingModule } from '@nestjs/testing';
import { AdviceModuleController } from './advice-module.controller';
import { AdviceModuleService } from './advice-module.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';

describe('AdviceModuleController', () => {
  let controller: AdviceModuleController;
  let service: AdviceModuleService;
  let adviceModuleRepository: Repository<AdviceModule>;
  let adviceTypeRepository: Repository<AdviceType>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdviceModuleController],
      providers: [
        AdviceModuleService,
        {
          provide: getRepositoryToken(AdviceModule),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(AdviceType),
          useValue: {
            findByIds: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AdviceModuleController>(AdviceModuleController);
    service = module.get<AdviceModuleService>(AdviceModuleService);
    adviceModuleRepository = module.get<Repository<AdviceModule>>(
      getRepositoryToken(AdviceModule),
    );
    adviceTypeRepository = module.get<Repository<AdviceType>>(
      getRepositoryToken(AdviceType),
    );
  });

  describe('findAll', () => {
    it('should return an array of advice modules', async () => {
      const expectedResult = [
        {
          id: 1,
          name: 'BMI 管理',
          adviceTypes: [
            {
              id: 1,
              name: '运动建议',
              advices: [],
              adviceModules: [],
              prompts: [],
            },
          ],
          advices: [],
          prompts: [],
        },
        {
          id: 2,
          name: '血脂管理',
          adviceTypes: [
            {
              id: 2,
              name: '饮食建议',
              advices: [],
              adviceModules: [],
              prompts: [],
            },
          ],
          advices: [],
          prompts: [],
        },
      ];
      jest.spyOn(service, 'findAll').mockResolvedValue(expectedResult);
      expect(await controller.findAll()).toBe(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a single advice module', async () => {
      const expectedResult = {
        id: 1,
        name: 'BMI 管理',
        adviceTypes: [
          {
            id: 1,
            name: '运动建议',
            advices: [],
            adviceModules: [],
            prompts: [],
          },
        ],
        advices: [],
        prompts: [],
      };
      jest.spyOn(service, 'findOne').mockResolvedValue(expectedResult);
      expect(await controller.findOne(1)).toBe(expectedResult);
    });
  });

  describe('create', () => {
    it('should create a new advice module', async () => {
      const createAdviceModuleDto = { name: '新模块', adviceTypeIds: [1, 2] };
      const expectedResult = {
        id: 3,
        name: '新模块',
        adviceTypes: [
          {
            id: 1,
            name: '运动建议',
            advices: [],
            adviceModules: [],
            prompts: [],
          },
          {
            id: 2,
            name: '饮食建议',
            advices: [],
            adviceModules: [],
            prompts: [],
          },
        ],
        advices: [],
        prompts: [],
      };
      jest.spyOn(service, 'create').mockResolvedValue(expectedResult);
      expect(await controller.create(createAdviceModuleDto)).toBe(
        expectedResult,
      );
    });
  });

  describe('update', () => {
    it('should update an existing advice module', async () => {
      const updateAdviceModuleDto = {
        name: '更新后的模块',
        adviceTypeIds: [3],
      };
      const expectedResult = {
        id: 1,
        name: '更新后的模块',
        adviceTypes: [
          {
            id: 3,
            name: '其他建议',
            advices: [],
            adviceModules: [],
            prompts: [],
          },
        ],
        advices: [],
        prompts: [],
      };
      jest.spyOn(service, 'update').mockResolvedValue(expectedResult);
      expect(await controller.update(1, updateAdviceModuleDto)).toBe(
        expectedResult,
      );
    });
  });

  describe('remove', () => {
    it('should remove an advice module', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);
      expect(await controller.remove(1)).toBeUndefined();
    });
  });

  describe('createAdviceType', () => {
    it('should create an advice type for an advice module', async () => {
      jest.spyOn(service, 'createAdviceType').mockResolvedValue(undefined);
      expect(
        await controller.createAdviceType(1, { adviseTypeId: 1 }),
      ).toBeUndefined();
    });
  });

  describe('readAdviceTypes', () => {
    it('should return advice type IDs for an advice module', async () => {
      const expectedResult = [1, 2];
      jest.spyOn(service, 'readAdviceTypes').mockResolvedValue(expectedResult);
      expect(await controller.readAdviceTypes(1)).toBe(expectedResult);
    });
  });

  describe('updateAdviceTypes', () => {
    it('should update advice types for an advice module', async () => {
      jest.spyOn(service, 'updateAdviceTypes').mockResolvedValue(undefined);
      expect(
        await controller.updateAdviceTypes(1, { adviseTypeIds: [1, 3] }),
      ).toBeUndefined();
    });
  });

  describe('deleteAdviceType', () => {
    it('should delete an advice type from an advice module', async () => {
      jest.spyOn(service, 'deleteAdviceType').mockResolvedValue(undefined);
      expect(await controller.deleteAdviceType(1, 1)).toBeUndefined();
    });
  });
});
