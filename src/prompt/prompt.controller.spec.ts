import { Test, TestingModule } from '@nestjs/testing';
import { PromptController } from './prompt.controller';
import { PromptService } from './prompt.service';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';

describe('PromptController', () => {
  let controller: PromptController;
  let service: PromptService;

  const mockPrompt = {
    id: 1,
    user: {
      id: 1,
      username: 'test',
      password: 'test',
      name: 'test',
      phone: '123',
      groupId: 1,
      campusId: 1,
      departmentId: 1,
      positionId: 1,
      enable: true,
      assignedAdvices: [],
      givenAdvices: [],
      reviews: [],
      prompts: [],
    },
    adviceModule: {
      id: 1,
      name: 'BMI 管理',
      advices: [],
      adviceTypes: [],
    },
    adviceType: {
      id: 1,
      name: '运动建议',
      advices: [],
      adviceModules: [],
    },
    prompt: '测试提示内容',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PromptController],
      providers: [
        {
          provide: PromptService,
          useValue: {
            create: jest.fn().mockResolvedValue(mockPrompt),
            findAll: jest.fn().mockResolvedValue([mockPrompt]),
            findOne: jest.fn().mockResolvedValue(mockPrompt),
            update: jest.fn().mockResolvedValue(mockPrompt),
            remove: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    controller = module.get<PromptController>(PromptController);
    service = module.get<PromptService>(PromptService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new prompt', async () => {
      const createPromptDto: CreatePromptDto = {
        userId: 1,
        adviceModuleId: 1,
        adviceTypeId: 1,
        prompt: '测试提示内容',
      };

      const result = await controller.create(createPromptDto);
      expect(result).toEqual(mockPrompt);
      expect(service.create).toHaveBeenCalledWith(createPromptDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of prompts', async () => {
      const result = await controller.findAll();
      expect(result).toEqual([mockPrompt]);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single prompt', async () => {
      const result = await controller.findOne('1');
      expect(result).toEqual(mockPrompt);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('should update a prompt', async () => {
      const updatePromptDto: UpdatePromptDto = { prompt: '更新后的提示内容' };
      const result = await controller.update('1', updatePromptDto);
      expect(result).toEqual(mockPrompt);
      expect(service.update).toHaveBeenCalledWith(1, updatePromptDto);
    });
  });

  describe('remove', () => {
    it('should delete a prompt', async () => {
      await controller.remove('1');
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
