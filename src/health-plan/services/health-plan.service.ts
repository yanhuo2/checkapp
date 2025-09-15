import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HealthPlan, HealthPlanStatus, HealthPlanType } from '../entities/health-plan.entity';
import { CreateHealthPlanDto } from '../dto/create-health-plan.dto';
import { UpdateHealthPlanDto } from '../dto/update-health-plan.dto';
import { HealthPlanDifyService } from './health-plan-dify.service';
import { AiGenerationDto } from '../dto/ai-generation.dto';

/**
 * 健康管理方案业务服务
 */
@Injectable()
export class HealthPlanService {
  private readonly logger = new Logger(HealthPlanService.name);

  constructor(
    @InjectRepository(HealthPlan)
    private readonly healthPlanRepository: Repository<HealthPlan>,
    private readonly healthPlanDifyService: HealthPlanDifyService,
  ) {}

  /**
   * 创建健康管理方案
   */
  async create(createHealthPlanDto: CreateHealthPlanDto): Promise<HealthPlan> {
    try {
      const healthPlan = this.healthPlanRepository.create(createHealthPlanDto);
      return await this.healthPlanRepository.save(healthPlan);
    } catch (error) {
      this.logger.error(`创建健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `创建健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取客户的所有健康管理方案
   */
  async findByCustomerId(customerId: number): Promise<HealthPlan[]> {
    try {
      return await this.healthPlanRepository.find({
        where: { customerId },
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      this.logger.error(`查询客户健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 根据ID获取健康管理方案
   */
  async findById(id: number): Promise<HealthPlan> {
    try {
      const healthPlan = await this.healthPlanRepository.findOne({ where: { id } });
      if (!healthPlan) {
        throw new HttpException('健康管理方案不存在', HttpStatus.NOT_FOUND);
      }
      return healthPlan;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`查询健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 更新健康管理方案
   */
  async update(id: number, updateHealthPlanDto: UpdateHealthPlanDto): Promise<HealthPlan> {
    try {
      const healthPlan = await this.findById(id);
      Object.assign(healthPlan, updateHealthPlanDto);
      return await this.healthPlanRepository.save(healthPlan);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`更新健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `更新健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 删除健康管理方案
   */
  async delete(id: number): Promise<void> {
    try {
      const healthPlan = await this.findById(id);
      await this.healthPlanRepository.remove(healthPlan);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`删除健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `删除健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取客户最新的健康管理方案
   */
  async getLatestByCustomerId(customerId: number): Promise<HealthPlan | null> {
    try {
      return await this.healthPlanRepository.findOne({
        where: { customerId },
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      this.logger.error(`查询客户最新健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户最新健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 根据方案类型获取客户的健康管理方案
   */
  async findByCustomerIdAndType(customerId: number, type: HealthPlanType): Promise<HealthPlan[]> {
    try {
      return await this.healthPlanRepository.find({
        where: { customerId, type },
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      this.logger.error(`查询客户特定类型健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户特定类型健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取所有健康管理方案
   */
  async findAll(): Promise<HealthPlan[]> {
    try {
      return await this.healthPlanRepository.find({
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      this.logger.error(`查询所有健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询所有健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 冒烟测试方法
   */
  async adminTest(): Promise<{ message: string; timestamp: Date }> {
    return {
      message: '健康管理方案服务运行正常',
      timestamp: new Date()
    };
  }
}
