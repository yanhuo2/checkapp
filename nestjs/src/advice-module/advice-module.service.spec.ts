import { Test, TestingModule } from '@nestjs/testing';
import { AdviceModuleService } from './advice-module.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';

describe('AdviceModuleService', () => {
  let service: AdviceModuleService;
  let adviceModuleRepository: Repository<AdviceModule>;
  let adviceTypeRepository: Repository<AdviceType>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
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
      jest
        .spyOn(adviceModuleRepository, 'find')
        .mockResolvedValue(expectedResult);
      expect(await service.findAll()).toBe(expectedResult);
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
      jest
        .spyOn(adviceModuleRepository, 'findOne')
        .mockResolvedValue(expectedResult);
      expect(await service.findOne(1)).toBe(expectedResult);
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
      jest
        .spyOn(adviceModuleRepository, 'create')
        .mockReturnValue(expectedResult);
      jest
        .spyOn(adviceModuleRepository, 'save')
        .mockResolvedValue(expectedResult);
      jest.spyOn(adviceTypeRepository, 'findByIds').mockResolvedValue([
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
      ]);
      expect(await service.create(createAdviceModuleDto)).toBe(expectedResult);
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
      jest.spyOn(adviceModuleRepository, 'findOne').mockResolvedValue({
        id: 1,
        name: 'BMI 管理',
        adviceTypes: [],
        advices: [],
        prompts: [],
      });
      jest.spyOn(adviceTypeRepository, 'findByIds').mockResolvedValue([
        {
          id: 3,
          name: '其他建议',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
      ]);
      jest
        .spyOn(adviceModuleRepository, 'save')
        .mockResolvedValue(expectedResult);
      expect(await service.update(1, updateAdviceModuleDto)).toStrictEqual(
        expectedResult,
      );
    });
  });

  describe('remove', () => {
    it('should remove an advice module', async () => {
      jest.spyOn(adviceModuleRepository, 'delete').mockResolvedValue(undefined);
      expect(await service.remove(1)).toBeUndefined();
    });
  });

  describe('createAdviceType', () => {
    it('should create an advice type for an advice module', async () => {
      const adviceModule = {
        id: 1,
        name: 'BMI 管理',
        adviceTypes: [],
        advices: [],
        prompts: [],
      };
      const adviceType = {
        id: 1,
        name: '运动建议',
        advices: [],
        adviceModules: [],
        prompts: [],
      };
      jest
        .spyOn(adviceModuleRepository, 'findOne')
        .mockResolvedValue(adviceModule);
      jest.spyOn(adviceTypeRepository, 'findOne').mockResolvedValue(adviceType);
      jest.spyOn(adviceModuleRepository, 'save').mockResolvedValue(undefined);
      expect(await service.createAdviceType(1, 1)).toBeUndefined();
    });
  });

  describe('readAdviceTypes', () => {
    it('should return advice type IDs for an advice module', async () => {
      const expectedResult = [1, 2];
      const adviceModule = {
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
      jest
        .spyOn(adviceModuleRepository, 'findOne')
        .mockResolvedValue(adviceModule);
      expect(await service.readAdviceTypes(1)).toStrictEqual(expectedResult);
    });
  });

  describe('updateAdviceTypes', () => {
    it('should update advice types for an advice module', async () => {
      const adviceModule = {
        id: 1,
        name: 'BMI 管理',
        adviceTypes: [],
        advices: [],
        prompts: [],
      };
      const adviceTypes = [
        {
          id: 1,
          name: '运动建议',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
        {
          id: 3,
          name: '其他建议',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
      ];
      jest
        .spyOn(adviceModuleRepository, 'findOne')
        .mockResolvedValue(adviceModule);
      jest
        .spyOn(adviceTypeRepository, 'findByIds')
        .mockResolvedValue(adviceTypes);
      jest.spyOn(adviceModuleRepository, 'save').mockResolvedValue(undefined);
      expect(await service.updateAdviceTypes(1, [1, 3])).toBeUndefined();
    });
  });

  describe('deleteAdviceType', () => {
    it('should delete an advice type from an advice module', async () => {
      const adviceModule = {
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
      jest
        .spyOn(adviceModuleRepository, 'findOne')
        .mockResolvedValue(adviceModule);
      jest.spyOn(adviceModuleRepository, 'save').mockResolvedValue(undefined);
      expect(await service.deleteAdviceType(1, 1)).toBeUndefined();
    });
  });
});
