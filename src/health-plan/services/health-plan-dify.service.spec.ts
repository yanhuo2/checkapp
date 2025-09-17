import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HealthPlanDifyService, HealthPlanGenerationOptions } from './health-plan-dify.service';
import { DifyApiService } from '../../order/dify-api.service';
import { HealthPlanType } from '../entities/health-plan.entity';

describe('HealthPlanDifyService', () => {
  let service: HealthPlanDifyService;
  let difyApiService: DifyApiService;
  let configService: ConfigService;

  const mockDifyApiService = {
    uploadFile: jest.fn(),
    runWorkflow: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthPlanDifyService,
        {
          provide: DifyApiService,
          useValue: mockDifyApiService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<HealthPlanDifyService>(HealthPlanDifyService);
    difyApiService = module.get<DifyApiService>(DifyApiService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('buildCustomPrompt', () => {
    it('should build prompt with all options enabled', () => {
      const options: HealthPlanGenerationOptions = {
        includeDiagnosis: true,
        includeLifestyle: true,
        includeFollowup: true,
        customPrompt: '重点关注心血管健康',
      };

      const result = (service as any).buildCustomPrompt(options);

      expect(result).toContain('【诊断结果分析】');
      expect(result).toContain('【生活方式建议】');
      expect(result).toContain('【随访计划安排】');
      expect(result).toContain('重点关注心血管健康');
      expect(result).toContain('【格式要求】');
    });

    it('should build prompt with only diagnosis enabled', () => {
      const options: HealthPlanGenerationOptions = {
        includeDiagnosis: true,
        includeLifestyle: false,
        includeFollowup: false,
      };

      const result = (service as any).buildCustomPrompt(options);

      expect(result).toContain('【诊断结果分析】');
      expect(result).not.toContain('【生活方式建议】');
      expect(result).not.toContain('【随访计划安排】');
    });

    it('should build prompt with custom prompt only', () => {
      const options: HealthPlanGenerationOptions = {
        customPrompt: '只需要生成三个字"我好帅"',
      };

      const result = (service as any).buildCustomPrompt(options);

      expect(result).toContain('只需要生成三个字"我好帅"');
      expect(result).toContain('【特殊要求】');
    });
  });

  describe('getSystemPromptByPlanType', () => {
    it('should return cardiovascular prompt for CARDIOVASCULAR type', () => {
      const result = (service as any).getSystemPromptByPlanType(HealthPlanType.CARDIOVASCULAR);
      expect(result).toContain('心脑血管健康管理专家');
    });

    it('should return cancer prompt for CANCER type', () => {
      const result = (service as any).getSystemPromptByPlanType(HealthPlanType.CANCER);
      expect(result).toContain('肿瘤健康管理专家');
    });

    it('should return default prompt for unknown type', () => {
      const result = (service as any).getSystemPromptByPlanType('UNKNOWN' as HealthPlanType);
      expect(result).toContain('心脑血管健康管理专家');
    });
  });

  describe('generateHealthPlan', () => {
    const mockHealthRecordData = {
      customerId: 12345,
      basicInfo: { name: '张三', age: 45, gender: '男' },
      medicalHistory: [],
      examinationResults: [],
    };

    const mockOptions: HealthPlanGenerationOptions = {
      includeDiagnosis: true,
      includeLifestyle: true,
      includeFollowup: true,
      customPrompt: '重点关注心血管健康',
    };

    beforeEach(() => {
      mockConfigService.get.mockReturnValue('test-api-key');
      mockDifyApiService.uploadFile.mockResolvedValue('file-123');
      mockDifyApiService.runWorkflow.mockResolvedValue({
        text: '生成的健康管理方案内容',
      });
    });

    it('should generate health plan successfully', async () => {
      const result = await service.generateHealthPlan(
        12345,
        '张三',
        HealthPlanType.CARDIOVASCULAR,
        mockHealthRecordData,
        mockOptions,
      );

      expect(result).toBe('生成的健康管理方案内容');
      expect(mockDifyApiService.uploadFile).toHaveBeenCalledWith(
        JSON.stringify(mockHealthRecordData),
        expect.stringContaining('health_record_12345_'),
        'test-api-key',
      );
      expect(mockDifyApiService.runWorkflow).toHaveBeenCalledWith(
        expect.objectContaining({
          planType: HealthPlanType.CARDIOVASCULAR,
          generationOptions: mockOptions,
          customPrompt: expect.stringContaining('重点关注心血管健康'),
        }),
        'test-api-key',
      );
    });

    it('should throw error when API key is not configured', async () => {
      mockConfigService.get.mockReturnValue('');

      await expect(
        service.generateHealthPlan(
          12345,
          '张三',
          HealthPlanType.CARDIOVASCULAR,
          mockHealthRecordData,
          mockOptions,
        ),
      ).rejects.toThrow('Dify API密钥未配置');
    });
  });
});
