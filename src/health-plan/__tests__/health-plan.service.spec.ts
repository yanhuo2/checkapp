import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HealthPlanService } from '../services/health-plan.service';
import { HealthPlanDifyService } from '../services/health-plan-dify.service';
import { HealthPlan, HealthPlanStatus, HealthPlanType } from '../entities/health-plan.entity';
import { CreateHealthPlanDto } from '../dto/create-health-plan.dto';
import { HttpException } from '@nestjs/common';

describe('HealthPlanService', () => {
  let service: HealthPlanService;
  let repository: Repository<HealthPlan>;
  let difyService: HealthPlanDifyService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockDifyService = {
    generateHealthPlan: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthPlanService,
        {
          provide: getRepositoryToken(HealthPlan),
          useValue: mockRepository,
        },
        {
          provide: HealthPlanDifyService,
          useValue: mockDifyService,
        },
      ],
    }).compile();

    service = module.get<HealthPlanService>(HealthPlanService);
    repository = module.get<Repository<HealthPlan>>(getRepositoryToken(HealthPlan));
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

      mockRepository.create.mockReturnValue(expectedHealthPlan);
      mockRepository.save.mockResolvedValue(expectedHealthPlan);

      const result = await service.create(createDto);

      expect(mockRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockRepository.save).toHaveBeenCalledWith(expectedHealthPlan);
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
      mockRepository.create.mockReturnValue(createDto);
      mockRepository.save.mockRejectedValue(error);

      await expect(service.create(createDto)).rejects.toThrow(HttpException);
    });
  });

  describe('findByCustomerId', () => {
    it('应该成功获取客户的所有健康管理方案', async () => {
      const customerId = 1;
      const expectedPlans = [
        { id: 1, customerId, type: HealthPlanType.CARDIOVASCULAR, title: '方案1' },
        { id: 2, customerId, type: HealthPlanType.CANCER, title: '方案2' },
      ];

      mockRepository.find.mockResolvedValue(expectedPlans);

      const result = await service.findByCustomerId(customerId);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { customerId },
        order: { createdAt: 'DESC' }
      });
      expect(result).toEqual(expectedPlans);
    });

    it('查询失败时应该抛出异常', async () => {
      const customerId = 1;
      const error = new Error('数据库错误');
      mockRepository.find.mockRejectedValue(error);

      await expect(service.findByCustomerId(customerId)).rejects.toThrow(HttpException);
    });
  });

  describe('findById', () => {
    it('应该成功根据ID获取健康管理方案', async () => {
      const id = 1;
      const expectedPlan = {
        id,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管健康管理方案',
        content: '方案内容',
      };

      mockRepository.findOne.mockResolvedValue(expectedPlan);

      const result = await service.findById(id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id } });
      expect(result).toEqual(expectedPlan);
    });

    it('方案不存在时应该抛出异常', async () => {
      const id = 999;
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findById(id)).rejects.toThrow(HttpException);
    });

    it('查询失败时应该抛出异常', async () => {
      const id = 1;
      const error = new Error('数据库错误');
      mockRepository.findOne.mockRejectedValue(error);

      await expect(service.findById(id)).rejects.toThrow(HttpException);
    });
  });

  describe('update', () => {
    it('应该成功更新健康管理方案', async () => {
      const id = 1;
      const updateData = { title: '更新后的标题' };
      const existingPlan = {
        id,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '原标题',
        content: '方案内容',
      };
      const updatedPlan = { ...existingPlan, ...updateData };

      jest.spyOn(service, 'findById').mockResolvedValue(existingPlan as HealthPlan);
      mockRepository.save.mockResolvedValue(updatedPlan);

      const result = await service.update(id, updateData);

      expect(service.findById).toHaveBeenCalledWith(id);
      expect(mockRepository.save).toHaveBeenCalledWith(updatedPlan);
      expect(result).toEqual(updatedPlan);
    });
  });

  describe('delete', () => {
    it('应该成功删除健康管理方案', async () => {
      const id = 1;
      const existingPlan = {
        id,
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '要删除的方案',
        content: '方案内容',
      };

      jest.spyOn(service, 'findById').mockResolvedValue(existingPlan as HealthPlan);
      mockRepository.remove.mockResolvedValue(existingPlan);

      await service.delete(id);

      expect(service.findById).toHaveBeenCalledWith(id);
      expect(mockRepository.remove).toHaveBeenCalledWith(existingPlan);
    });
  });

  describe('getLatestByCustomerId', () => {
    it('应该成功获取客户最新的健康管理方案', async () => {
      const customerId = 1;
      const expectedPlan = {
        id: 1,
        customerId,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '最新方案',
        content: '方案内容',
      };

      mockRepository.findOne.mockResolvedValue(expectedPlan);

      const result = await service.getLatestByCustomerId(customerId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { customerId },
        order: { createdAt: 'DESC' }
      });
      expect(result).toEqual(expectedPlan);
    });

    it('客户没有方案时应该返回null', async () => {
      const customerId = 1;
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.getLatestByCustomerId(customerId);

      expect(result).toBeNull();
    });
  });

  describe('findByCustomerIdAndType', () => {
    it('应该成功根据客户ID和方案类型获取健康管理方案', async () => {
      const customerId = 1;
      const type = HealthPlanType.CARDIOVASCULAR;
      const expectedPlans = [
        { id: 1, customerId, type, title: '心血管方案1' },
        { id: 2, customerId, type, title: '心血管方案2' },
      ];

      mockRepository.find.mockResolvedValue(expectedPlans);

      const result = await service.findByCustomerIdAndType(customerId, type);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { customerId, type },
        order: { createdAt: 'DESC' }
      });
      expect(result).toEqual(expectedPlans);
    });
  });

  describe('findAll', () => {
    it('应该成功获取所有健康管理方案', async () => {
      const expectedPlans = [
        { id: 1, customerId: 1, type: HealthPlanType.CARDIOVASCULAR, title: '方案1' },
        { id: 2, customerId: 2, type: HealthPlanType.CANCER, title: '方案2' },
      ];

      mockRepository.find.mockResolvedValue(expectedPlans);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' }
      });
      expect(result).toEqual(expectedPlans);
    });
  });

  describe('adminTest', () => {
    it('应该返回正确的测试信息', async () => {
      const result = await service.adminTest();

      expect(result).toEqual({
        message: '健康管理方案服务运行正常',
        timestamp: expect.any(Date)
      });
    });
  });
});
