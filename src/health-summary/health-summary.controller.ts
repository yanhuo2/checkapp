import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HealthSummaryService } from './health-summary.service';

@ApiTags('health-summary')
@Controller('api/health-summary')
export class HealthSummaryController {
  constructor(private readonly healthSummaryService: HealthSummaryService) {}

  @Get('daily')
  @ApiOperation({ summary: '获取每日健康摘要' })
  @ApiQuery({ name: 'phone', required: true, description: '手机号码' })
  @ApiQuery({ name: 'date', required: true, description: '日期 (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: '返回每日健康摘要数据' })
  async getDailySummary(
    @Query('phone') phone: string,
    @Query('date') date: string,
  ) {
    try {
      if (!phone || !date) {
        throw new HttpException(
          'Phone and date are required',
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

      return this.healthSummaryService.getDailySummary(phone, date);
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
  @ApiQuery({ name: 'phone', required: true, description: '手机号码' })
  @ApiQuery({ name: 'month', required: true, description: '月份 (YYYY-MM)' })
  @ApiResponse({ status: 200, description: '返回月度运动目标完成情况' })
  async getMonthlyStats(
    @Query('phone') phone: string,
    @Query('month') month: string,
  ) {
    try {
      if (!phone || !month) {
        throw new HttpException(
          'Phone and month are required',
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

      return this.healthSummaryService.getMonthlyStats(phone, month);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get monthly stats',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
