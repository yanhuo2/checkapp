import { Test, TestingModule } from '@nestjs/testing';
import { HealthPlanController } from '../controllers/health-plan.controller';
import { HealthPlanService } from '../services/health-plan.service';
import { HealthPlanDifyService } from '../services/health-plan-dify.service';
import { HealthPlan, HealthPlanStatus, HealthPlanType } from '../entities/health-plan.entity';
import { CreateHealthPlanDto } from '../dto/create-health-plan.dto';
import { AiGenerationDto } from '../dto/ai-generation.dto';
import { HttpException } from '@nestjs/common';

describe('HealthPlanController', () => {
  let controller: HealthPlanController;
  let service: HealthPlanService;
  let difyService: HealthPlanDifyService;

  const mockHealthPlanService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByCustomerId: jest.fn(),
    findByCustomerIdAndType: jest.fn(),
    getLatestByCustomerId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    adminTest: jest.fn(),
  };

  const mockDifyService = {
    generateHealthPlan: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthPlanController],
      providers: [
        {
          provide: HealthPlanService,
          useValue: mockHealthPlanService,
        },
        {
          provide: HealthPlanDifyService,
          useValue: mockDifyService,
        },
      ],
    }).compile();

    controller = module.get<HealthPlanController>(HealthPlanController);
    service = module.get<HealthPlanService>(HealthPlanService);
    difyService = module.get<HealthPlanDifyService>(HealthPlanDifyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('应该成功创建健康管理方案', async () => {
      const createDto: CreateHealthPlanDto = {
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管健康管理方案',
        content: '方案内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      };

      const expectedHealthPlan = {
        id: 1,
        ...createDto,
        status: HealthPlanStatus.DRAFT,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockHealthPlanService.create.mockResolvedValue(expectedHealthPlan);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(expectedHealthPlan);
    });

    it('创建失败时应该抛出异常', async () => {
      const createDto: CreateHealthPlanDto = {
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管健康管理方案',
        content: '方案内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      };

      const error = new Error('数据库错误');
      mockHealthPlanService.create.mockRejectedValue(error);

      await expect(controller.create(createDto)).rejects.toThrow(HttpException);
    });
  });

  describe('findAll', () => {
    it('应该成功获取所有健康管理方案', async () => {
      const expectedPlans = [
        { id: 1, customerId: 1, type: HealthPlanType.CARDIOVASCULAR, title: '方案1' },
        { id: 2, customerId: 2, type: HealthPlanType.CANCER, title: '方案2' },
      ];

      mockHealthPlanService.findAll.mockResolvedValue(expectedPlans);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedPlans);
    });
  });

  describe('findById', () => {
    it('应该成功根据ID获取健康管理方案', async () => {
      const id = '1';
      const expectedPlan = {
        id: 1,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管健康管理方案',
        content: '方案内容',
      };

      mockHealthPlanService.findById.mockResolvedValue(expectedPlan);

      const result = await controller.findById(id);

      expect(service.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedPlan);
    });
  });

  describe('findByCustomerId', () => {
    it('应该成功根据客户ID获取健康管理方案', async () => {
      const customerId = '1';
      const expectedPlans = [
        { id: 1, customerId: 1, type: HealthPlanType.CARDIOVASCULAR, title: '方案1' },
        { id: 2, customerId: 1, type: HealthPlanType.CANCER, title: '方案2' },
      ];

      mockHealthPlanService.findByCustomerId.mockResolvedValue(expectedPlans);

      const result = await controller.findByCustomerId(customerId);

      expect(service.findByCustomerId).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedPlans);
    });
  });

  describe('findByCustomerIdAndType', () => {
    it('应该成功根据客户ID和方案类型获取健康管理方案', async () => {
      const customerId = '1';
      const type = 'cardiovascular';
      const expectedPlans = [
        { id: 1, customerId: 1, type: HealthPlanType.CARDIOVASCULAR, title: '心血管方案1' },
        { id: 2, customerId: 1, type: HealthPlanType.CARDIOVASCULAR, title: '心血管方案2' },
      ];

      mockHealthPlanService.findByCustomerIdAndType.mockResolvedValue(expectedPlans);

      const result = await controller.findByCustomerIdAndType(customerId, type);

      expect(service.findByCustomerIdAndType).toHaveBeenCalledWith(1, type);
      expect(result).toEqual(expectedPlans);
    });
  });

  describe('getLatestByCustomerId', () => {
    it('应该成功获取客户最新的健康管理方案', async () => {
      const customerId = '1';
      const expectedPlan = {
        id: 1,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '最新方案',
        content: '方案内容',
      };

      mockHealthPlanService.getLatestByCustomerId.mockResolvedValue(expectedPlan);

      const result = await controller.getLatestByCustomerId(customerId);

      expect(service.getLatestByCustomerId).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedPlan);
    });
  });

  describe('update', () => {
    it('应该成功更新健康管理方案', async () => {
      const id = '1';
      const updateData = { title: '更新后的标题' };
      const updatedPlan = {
        id: 1,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '更新后的标题',
        content: '方案内容',
      };

      mockHealthPlanService.update.mockResolvedValue(updatedPlan);

      const result = await controller.update(id, updateData);

      expect(service.update).toHaveBeenCalledWith(1, updateData);
      expect(result).toEqual(updatedPlan);
    });
  });

  describe('delete', () => {
    it('应该成功删除健康管理方案', async () => {
      const id = '1';
      const expectedMessage = { message: '健康管理方案删除成功' };

      mockHealthPlanService.delete.mockResolvedValue(undefined);

      const result = await controller.delete(id);

      expect(service.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedMessage);
    });
  });

  describe('generateHealthPlan', () => {
    it('应该成功生成健康管理方案', async () => {
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
        includeDiagnosis: true,
        includeLifestyle: true,
        includeFollowup: false,
        customPrompt: '特殊要求',
      };

      const customerId = '1';
      const customerName = '张三';

      const mockHealthRecordData = {
        customerId: 1,
        healthRecords: [
          { type: 'blood_pressure', value: '120/80', unit: 'mmHg' },
          { type: 'heart_rate', value: '75', unit: 'bpm' },
        ],
      };

      const generatedContent = '这是生成的健康管理方案内容...';

      // Mock fetch for health record data
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockHealthRecordData),
      });

      mockDifyService.generateHealthPlan.mockResolvedValue(generatedContent);

      const result = await controller.generateHealthPlan(aiGenerationDto, customerId, customerName);

      expect(difyService.generateHealthPlan).toHaveBeenCalledWith(
        1,
        customerName,
        HealthPlanType.CARDIOVASCULAR,
        mockHealthRecordData,
        {
          includeDiagnosis: true,
          includeLifestyle: true,
          includeFollowup: false,
          customPrompt: '特殊要求',
        }
      );

      expect(result).toEqual({
        content: generatedContent,
        message: '健康管理方案生成成功',
      });
    });

    it('客户ID或客户姓名为空时应该抛出异常', async () => {
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
      };

      await expect(controller.generateHealthPlan(aiGenerationDto, '', '')).rejects.toThrow(HttpException);
      await expect(controller.generateHealthPlan(aiGenerationDto, '1', '')).rejects.toThrow(HttpException);
      await expect(controller.generateHealthPlan(aiGenerationDto, '', '张三')).rejects.toThrow(HttpException);
    });

    it('获取健康记录失败时应该抛出异常', async () => {
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
      };

      const customerId = '1';
      const customerName = '张三';

      // Mock fetch to return error
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(controller.generateHealthPlan(aiGenerationDto, customerId, customerName)).rejects.toThrow(HttpException);
    });

    it('Dify服务失败时应该抛出异常', async () => {
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
      };

      const customerId = '1';
      const customerName = '张三';

      const mockHealthRecordData = {
        customerId: 1,
        healthRecords: [],
      };

      // Mock fetch for health record data
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockHealthRecordData),
      });

      const error = new Error('Dify服务错误');
      mockDifyService.generateHealthPlan.mockRejectedValue(error);

      await expect(controller.generateHealthPlan(aiGenerationDto, customerId, customerName)).rejects.toThrow(HttpException);
    });
  });

  describe('adminTest', () => {
    it('应该成功执行冒烟测试', async () => {
      const expectedResult = {
        message: '健康管理方案服务运行正常',
        timestamp: new Date(),
      };

      mockHealthPlanService.adminTest.mockResolvedValue(expectedResult);

      const result = await controller.adminTest();

      expect(service.adminTest).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });
});
