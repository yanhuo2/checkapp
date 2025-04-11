import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromptService } from './prompt.service';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { Group } from '../groups/entities/group.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Department } from '../department/entities/department.entity';
import { Position } from '../position/entities/position.entity';

describe('PromptService', () => {
  let service: PromptService;
  let repository: Repository<Prompt>;

  const mockGroup: Group = {
    id: 1,
    name: '汉吉健康',
  };

  const mockCampus: Campus = {
    id: 1,
    name: '南昌院区',
    group: mockGroup,
    departments: [],
  };

  const mockDepartment: Department = {
    id: 1,
    name: '客户运营部',
    campusId: 1,
  };

  const mockPosition: Position = {
    id: 1,
    name: '系统管理员',
  };

  const mockPrompt: Prompt = {
    id: 1,
    user: {
      id: 1,
      username: 'test',
      password: 'test',
      name: 'test',
      phone: '123',
      group: mockGroup,
      campus: mockCampus,
      department: mockDepartment,
      position: mockPosition,
      enable: true,
      prompts: [],
      reviews: [],
    },
    adviceModule: {
      id: 1,
      name: 'BMI 管理',
      advices: [],
      adviceTypes: [],
      prompts: [],
    },
    adviceType: {
      id: 1,
      name: '运动建议',
      advices: [],
      adviceModules: [],
      prompts: [],
    },
    prompt: '测试提示内容',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromptService,
        {
          provide: getRepositoryToken(Prompt),
          useValue: {
            create: jest.fn().mockResolvedValue(mockPrompt),
            save: jest.fn().mockResolvedValue(mockPrompt),
            find: jest.fn().mockResolvedValue([mockPrompt]),
            findOne: jest.fn().mockResolvedValue(mockPrompt),
            update: jest.fn().mockResolvedValue({ affected: 1 }),
            delete: jest.fn().mockResolvedValue({ affected: 1 }),
          },
        },
      ],
    }).compile();

    service = module.get<PromptService>(PromptService);
    repository = module.get<Repository<Prompt>>(getRepositoryToken(Prompt));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new prompt', async () => {
      const createPromptDto: CreatePromptDto = {
        userId: 1,
        adviceModuleId: 1,
        adviceTypeId: 1,
        prompt: '测试提示内容',
      };

      const result = await service.create(createPromptDto);
      expect(result).toEqual(mockPrompt);
      expect(repository.create).toHaveBeenCalledWith(createPromptDto);
      expect(repository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of prompts', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockPrompt]);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single prompt', async () => {
      const result = await service.findOne(1);
      expect(result).toEqual(mockPrompt);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['user', 'adviceModule', 'adviceType'],
      });
    });
  });

  describe('update', () => {
    it('should update a prompt', async () => {
      const updatePromptDto = { prompt: '更新后的提示内容' };
      const result = await service.update(1, updatePromptDto);
      expect(result).toEqual(mockPrompt);
      expect(repository.update).toHaveBeenCalledWith(1, updatePromptDto);
    });
  });

  describe('remove', () => {
    it('should delete a prompt', async () => {
      const result = await service.remove(1);
      expect(result).toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith(1);
    });
  });
});
