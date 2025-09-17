import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  HttpException, 
  HttpStatus,
  Logger 
} from '@nestjs/common';
import { HealthPlanService } from '../services/health-plan.service';
import { HealthPlanDifyService } from '../services/health-plan-dify.service';
import { HealthRecordService } from '../../health-record/health-record.service';
import { CreateHealthPlanDto } from '../dto/create-health-plan.dto';
import { UpdateHealthPlanDto } from '../dto/update-health-plan.dto';
import { AiGenerationDto } from '../dto/ai-generation.dto';
import { HealthPlan, HealthPlanType } from '../entities/health-plan.entity';

/**
 * 健康管理方案控制器
 */
@Controller('api/health-plan')
export class HealthPlanController {
  private readonly logger = new Logger(HealthPlanController.name);

  constructor(
    private readonly healthPlanService: HealthPlanService,
    private readonly healthPlanDifyService: HealthPlanDifyService,
    private readonly healthRecordService: HealthRecordService, // 注入健康记录服务
  ) {}

  /**
   * 创建健康管理方案
   */
  @Post()
  async create(@Body() createHealthPlanDto: CreateHealthPlanDto): Promise<HealthPlan> {
    try {
      return await this.healthPlanService.create(createHealthPlanDto);
    } catch (error) {
      this.logger.error(`创建健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `创建健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取所有健康管理方案
   */
  @Get()
  async findAll(): Promise<HealthPlan[]> {
    try {
      return await this.healthPlanService.findAll();
    } catch (error) {
      this.logger.error(`查询所有健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询所有健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 根据ID获取健康管理方案
   */
  @Get(':id')
  async findById(@Param('id') id: string): Promise<HealthPlan> {
    try {
      return await this.healthPlanService.findById(+id);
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
   * 根据客户ID获取健康管理方案
   */
  @Get('customer/:customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<HealthPlan[]> {
    try {
      return await this.healthPlanService.findByCustomerId(+customerId);
    } catch (error) {
      this.logger.error(`查询客户健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 根据客户ID和方案类型获取健康管理方案
   */
  @Get('customer/:customerId/type/:type')
  async findByCustomerIdAndType(
    @Param('customerId') customerId: string,
    @Param('type') type: string
  ): Promise<HealthPlan[]> {
    try {
      // 验证类型参数是否为有效的枚举值
      if (!Object.values(HealthPlanType).includes(type as HealthPlanType)) {
        throw new HttpException('无效的方案类型', HttpStatus.BAD_REQUEST);
      }
      return await this.healthPlanService.findByCustomerIdAndType(+customerId, type as HealthPlanType);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`查询客户特定类型健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户特定类型健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取客户最新的健康管理方案
   */
  @Get('customer/:customerId/latest')
  async getLatestByCustomerId(@Param('customerId') customerId: string): Promise<HealthPlan | null> {
    try {
      return await this.healthPlanService.getLatestByCustomerId(+customerId);
    } catch (error) {
      this.logger.error(`查询客户最新健康管理方案失败: ${error.message}`, error.stack);
      throw new HttpException(
        `查询客户最新健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 更新健康管理方案
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateHealthPlanDto: UpdateHealthPlanDto
  ): Promise<HealthPlan> {
    try {
      return await this.healthPlanService.update(+id, updateHealthPlanDto);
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
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    try {
      await this.healthPlanService.delete(+id);
      return { message: '健康管理方案删除成功' };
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
   * AI生成健康管理方案（核心功能）
   */
  @Post('generate')
  async generateHealthPlan(
    @Body() aiGenerationDto: AiGenerationDto,
    @Query('customerId') customerId: string,
    @Query('customerName') customerName: string
  ): Promise<{ content: string; message: string }> {
    try {
      if (!customerId || !customerName) {
        throw new HttpException('客户ID和客户姓名不能为空', HttpStatus.BAD_REQUEST);
      }

      this.logger.log(`开始为客户 ${customerName} 生成 ${aiGenerationDto.planType} 类型的健康管理方案`);

      // 1. 直接调用健康记录服务获取客户健康数据
      this.logger.log(`步骤1: 通过健康记录服务获取客户 ${customerId} 的健康数据...`);
      const healthRecordData = await this.healthRecordService.getHealthRecord(
        undefined, // customerNumber
        undefined, // name
        +customerId, // customerId
        undefined, // orderId
        {
          includeBasicInfo: true,
          includeMedicalHistory: true,
          includeMedication: true,
          includeLifestyle: true,
          includePhysicalExam: true,
          includeExam: true,
          includeSurvey: true,
          includeSummaries: true
        }
      );

      this.logger.log(`成功获取客户健康数据，数据类型: ${typeof healthRecordData}, 键数量: ${Object.keys(healthRecordData).length}`);
      this.logger.log(`健康数据预览: ${JSON.stringify(healthRecordData).substring(0, 300)}...`);

      // 2. 调用Dify服务生成健康管理方案
      this.logger.log(`步骤2: 调用Dify服务生成健康管理方案...`);
      const generatedContent = await this.healthPlanDifyService.generateHealthPlan(
        +customerId,
        customerName,
        aiGenerationDto.planType,
        healthRecordData,
        {
          includeDiagnosis: aiGenerationDto.includeDiagnosis,
          includeLifestyle: aiGenerationDto.includeLifestyle,
          includeFollowup: aiGenerationDto.includeFollowup,
          customPrompt: aiGenerationDto.customPrompt
        }
      );

      this.logger.log(`成功为客户 ${customerName} 生成健康管理方案`);

      return {
        content: generatedContent,
        message: '健康管理方案生成成功'
      };

    } catch (error) {
      this.logger.error(`AI生成健康管理方案失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        `AI生成健康管理方案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 冒烟测试接口
   */
  @Get('admin/test')
  async adminTest(): Promise<{ message: string; timestamp: Date }> {
    try {
      return await this.healthPlanService.adminTest();
    } catch (error) {
      this.logger.error(`冒烟测试失败: ${error.message}`, error.stack);
      throw new HttpException(
        `冒烟测试失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
