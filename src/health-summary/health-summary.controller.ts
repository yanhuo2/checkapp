import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HealthSummaryService } from './health-summary.service';

@ApiTags('health-summary')
@Controller('api/health-summary')
export class HealthSummaryController {
  private readonly logger = new Logger(HealthSummaryController.name);

  constructor(private readonly healthSummaryService: HealthSummaryService) { }

  @Get('daily')
  @ApiOperation({ summary: '获取每日健康摘要' })
  @ApiQuery({ name: 'customerId', required: true, description: '客户ID' })
  @ApiQuery({ name: 'date', required: true, description: '日期 (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: '返回每日健康摘要数据' })
  async getDailySummary(
    @Query('customerId') customerId: string,
    @Query('date') date: string,
  ) {
    try {
      if (!customerId || !date) {
        throw new HttpException(
          'Customer ID and date are required',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 验证日期格式
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new HttpException(
          'Invalid date format. Use YYYY-MM-DD',
          HttpStatus.BAD_REQUEST,
        );
      }

      return this.healthSummaryService.getDailySummary(+customerId, date);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get daily summary',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('monthly')
  @ApiOperation({ summary: '获取月度运动目标完成情况' })
  @ApiQuery({ name: 'customerId', required: true, description: '客户ID' })
  @ApiQuery({ name: 'month', required: true, description: '月份 (YYYY-MM)' })
  @ApiResponse({ status: 200, description: '返回月度运动目标完成情况' })
  async getMonthlyStats(
    @Query('customerId') customerId: string,
    @Query('month') month: string,
  ) {
    try {
      if (!customerId || !month) {
        throw new HttpException(
          'Customer ID and month are required',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 验证月份格式
      if (!/^\d{4}-\d{2}$/.test(month)) {
        throw new HttpException(
          'Invalid month format. Use YYYY-MM',
          HttpStatus.BAD_REQUEST,
        );
      }

      return this.healthSummaryService.getMonthlyStats(+customerId, month);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get monthly stats',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('generate-health-plan')
  @ApiOperation({ summary: '生成健康管理方案' })
  @ApiQuery({ name: 'customerId', required: false, description: '客户ID' })
  @ApiQuery({ name: 'phone', required: false, description: '手机号码' })
  @ApiQuery({ name: 'planType', required: true, description: '方案类型（如：心脑血管、糖尿病、高血压等）' })
  @ApiResponse({ status: 200, description: '健康管理方案生成成功' })
  @ApiResponse({ status: 400, description: '参数错误' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async generateHealthPlan(
    @Query('customerId') customerId?: string,
    @Query('phone') phone?: string,
    @Query('planType') planType?: string,
  ) {
    try {
      // 验证参数
      if (!planType) {
        throw new HttpException(
          '方案类型是必需的',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!customerId && !phone) {
        throw new HttpException(
          '客户ID或手机号码至少提供一个',
          HttpStatus.BAD_REQUEST,
        );
      }

      let actualCustomerId: number;

      // 如果提供了手机号码，先通过手机号码查找客户ID
      if (phone && !customerId) {
        actualCustomerId = await this.healthSummaryService.getCustomerIdByPhone(phone);
        if (!actualCustomerId) {
          throw new HttpException(
            '未找到该手机号码对应的客户',
            HttpStatus.NOT_FOUND,
          );
        }
      } else {
        actualCustomerId = parseInt(customerId, 10);
        if (isNaN(actualCustomerId)) {
          throw new HttpException(
            '无效的客户ID',
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      // 生成健康管理方案
      const result = await this.healthSummaryService.generateHealthPlan(actualCustomerId, planType);

      return {
        success: true,
        message: '健康管理方案生成成功',
        data: result
      };

    } catch (error) {
      // this.logger.error(`生成健康管理方案失败: ${error.message}`, error.stack); // Assuming logger is available
      throw new HttpException(
        error.message || '生成健康管理方案失败',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('test')
  @ApiOperation({ summary: '测试健康管理方案生成功能' })
  @ApiResponse({ status: 200, description: '测试成功' })
  async testHealthPlanGeneration() {
    try {
      // 测试生成健康管理方案
      const result = await this.healthSummaryService.generateHealthPlan(1, '心脑血管');
      return {
        success: true,
        message: '测试成功',
        data: result
      };
    } catch (error) {
      return {
        success: true,
        message: '测试失败',
        error: error.message
      };
    }
  }
}
