import { Test, TestingModule } from '@nestjs/testing';
import { HealthPlanController } from '../controllers/health-plan.controller';
import { HealthPlanService } from '../services/health-plan.service';
import { HealthPlanDifyService } from '../services/health-plan-dify.service';
import { HealthRecordService } from '../../health-record/health-record.service';
import { AiGenerationDto } from '../dto/ai-generation.dto';
import { HealthPlanType } from '../entities/health-plan.entity';

describe('HealthPlan Integration Tests', () => {
  let controller: HealthPlanController;
  let healthRecordService: HealthRecordService;
  let difyService: HealthPlanDifyService;

  const mockHealthRecordService = {
    getHealthRecord: jest.fn(),
  };

  const mockDifyService = {
    generateHealthPlan: jest.fn(),
  };

  const mockHealthPlanService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByCustomerId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    adminTest: jest.fn(),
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
        {
          provide: HealthRecordService,
          useValue: mockHealthRecordService,
        },
      ],
    }).compile();

    controller = module.get<HealthPlanController>(HealthPlanController);
    healthRecordService = module.get<HealthRecordService>(HealthRecordService);
    difyService = module.get<HealthPlanDifyService>(HealthPlanDifyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateHealthPlan', () => {
    it('应该能正确获取客户健康数据并生成健康方案', async () => {
      // 准备测试数据
      const customerId = '123';
      const customerName = '张三';
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
        includeDiagnosis: true,
        includeLifestyle: true,
        includeFollowup: false,
        customPrompt: '重点关注血压管理',
      };

      // 模拟健康记录服务返回的数据
      const mockHealthData = {
        basicInfo: {
          ID: 123,
          name: '张三',
          gender: '男',
          age: 45,
          bloodType: 'A型',
        },
        medicalHistory: [
          {
            diseaseName: '高血压',
            diagnosisDate: '2023-01-01',
            treatmentStatus: '治疗中',
          },
        ],
        physicalExam: [
          {
            examDate: '2024-01-15',
            bloodPressure: '140/90 mmHg',
            heartRate: 85,
            weight: 75,
            height: 170,
          },
        ],
        exam: [
          {
            examName: '血常规',
            examResult: '正常',
            abnormalItems: [],
          },
        ],
        lifestyle: {
          smoking: '否',
          drinking: '偶尔',
          exercise: '每周3次',
          diet: '清淡饮食',
        },
        medication: [
          {
            medicationName: '硝苯地平',
            dosage: '10mg',
            frequency: '每日2次',
          },
        ],
        survey: [
          {
            question: '是否有头晕症状？',
            answer: '偶尔',
          },
        ],
        summaries: [
          {
            summaryType: '血压异常',
            description: '收缩压140mmHg，舒张压90mmHg，属于1级高血压',
            recommendation: '建议低盐饮食，规律运动',
          },
        ],
      };

      const mockGeneratedContent = '根据您的健康状况，为您制定以下心脑血管健康管理方案...';

      // 设置模拟服务的行为
      mockHealthRecordService.getHealthRecord.mockResolvedValue(mockHealthData);
      mockDifyService.generateHealthPlan.mockResolvedValue(mockGeneratedContent);

      // 执行测试
      const result = await controller.generateHealthPlan(aiGenerationDto, customerId, customerName);

      // 验证结果
      expect(result).toEqual({
        content: mockGeneratedContent,
        message: '健康管理方案生成成功',
      });

      // 验证健康记录服务被正确调用
      expect(mockHealthRecordService.getHealthRecord).toHaveBeenCalledWith(
        undefined, // customerNumber
        undefined, // name
        123, // customerId (转换为数字)
        {
          includeBasicInfo: true,
          includeMedicalHistory: true,
          includeMedication: true,
          includeLifestyle: true,
          includePhysicalExam: true,
          includeExam: true,
          includeSurvey: true,
          includeSummaries: true,
        }
      );

      // 验证Dify服务被正确调用
      expect(mockDifyService.generateHealthPlan).toHaveBeenCalledWith(
        123, // customerId
        customerName,
        HealthPlanType.CARDIOVASCULAR,
        mockHealthData, // 传递完整的健康数据
        {
          includeDiagnosis: true,
          includeLifestyle: true,
          includeFollowup: false,
          customPrompt: '重点关注血压管理',
        }
      );
    });

    it('应该能处理健康记录服务返回的空数据', async () => {
      const customerId = '456';
      const customerName = '李四';
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.METABOLISM,
        includeDiagnosis: false,
        includeLifestyle: true,
        includeFollowup: false,
      };

      // 模拟健康记录服务返回空数据
      const mockEmptyHealthData = {};

      mockHealthRecordService.getHealthRecord.mockResolvedValue(mockEmptyHealthData);
      mockDifyService.generateHealthPlan.mockResolvedValue('基于您的健康数据生成的管理方案...');

      const result = await controller.generateHealthPlan(aiGenerationDto, customerId, customerName);

      expect(result.message).toBe('健康管理方案生成成功');
      expect(mockHealthRecordService.getHealthRecord).toHaveBeenCalled();
      expect(mockDifyService.generateHealthPlan).toHaveBeenCalledWith(
        456,
        customerName,
        HealthPlanType.METABOLISM,
        mockEmptyHealthData,
        {
          includeDiagnosis: false,
          includeLifestyle: true,
          includeFollowup: false,
          customPrompt: undefined,
        }
      );
    });

    it('应该能正确处理健康记录服务异常', async () => {
      const customerId = '789';
      const customerName = '王五';
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CANCER,
        includeDiagnosis: true,
        includeLifestyle: false,
        includeFollowup: true,
      };

      // 模拟健康记录服务抛出异常
      mockHealthRecordService.getHealthRecord.mockRejectedValue(
        new Error('客户不存在或健康记录获取失败')
      );

      // 验证异常被正确抛出
      await expect(
        controller.generateHealthPlan(aiGenerationDto, customerId, customerName)
      ).rejects.toThrow('AI生成健康管理方案失败: 客户不存在或健康记录获取失败');

      expect(mockHealthRecordService.getHealthRecord).toHaveBeenCalled();
      expect(mockDifyService.generateHealthPlan).not.toHaveBeenCalled();
    });
  });
});
