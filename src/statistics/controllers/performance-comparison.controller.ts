import {
  Controller,
  Get,
  Query,
  Render,
  Req,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { PerformanceComparisonService } from '../services/performance-comparison.service';

/**
 * 客服绩效对比控制器
 * 负责处理客服绩效对比相关的请求
 */
@ApiTags('statistics-performance')
@Controller('statistics')
export class PerformanceComparisonController {
  private readonly logger = new Logger(PerformanceComparisonController.name);

  constructor(
    private readonly performanceService: PerformanceComparisonService,
  ) {}

  /**
   * 渲染客服绩效对比报表页面
   */
  @Get('performance-comparison')
  @UseGuards(AuthGuard)
  @Render('statistics/performance-comparison')
  async renderPerformanceComparisonPage(@Req() req) {
    this.logger.log('Rendering performance-comparison page');
    return {
      session: req.session,
      user: {
        id: req.session?.userId,
        name: req.session?.userName || '管理员',
        role: req.session?.userRole || '系统管理员',
      },
      currentPage: 'statistics',
    };
  }

  /**
   * 获取客服绩效对比数据
   */
  @Get('performance-comparison/data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服绩效对比数据' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: '开始日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: '结束日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'staffIds',
    required: false,
    description: '客服ID，多个用逗号分隔',
  })
  @ApiQuery({
    name: 'dictIds',
    required: false,
    description: '任务类型ID，多个用逗号分隔',
  })
  @ApiQuery({
    name: 'timeRange',
    required: false,
    description: '时间范围：today/thisWeek/thisMonth/lastMonth/thisQuarter/thisYear',
  })
  @ApiQuery({
    name: 'comparisonType',
    required: false,
    description: '对比类型：staff/average/target',
  })
  async getPerformanceData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('comparisonType') comparisonType?: 'staff' | 'average' | 'target',
  ) {
    this.logger.log(
      `获取客服绩效对比数据: startDate=${startDate}, endDate=${endDate}, staffIds=${staffIds}, dictIds=${dictIds}, timeRange=${timeRange}, comparisonType=${comparisonType}`,
    );

    try {
      const data = await this.performanceService.getPerformanceComparison({
        startDate,
        endDate,
        staffIds,
        dictIds,
        timeRange,
        comparisonType,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(
        `获取客服绩效对比数据失败: ${error.message}`,
        error.stack,
      );
      return {
        code: 500,
        message: '获取失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取平均值数据
   */
  @Get('performance-comparison/average')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取平均值数据' })
  async getAverageData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    this.logger.log('获取平均值数据');

    try {
      const data = await this.performanceService.getAveragePerformance({
        startDate,
        endDate,
        staffIds,
        dictIds,
        timeRange,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(`获取平均值数据失败: ${error.message}`, error.stack);
      return {
        code: 500,
        message: '获取失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取Top10排行榜数据
   */
  @Get('performance-comparison/top-performers')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取Top10排行榜数据' })
  @ApiQuery({
    name: 'metric',
    required: false,
    description: '排行指标：totalScore/taskCount/completionRate/connectionRate/qualityScore',
  })
  async getTopPerformers(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('metric') metric?: string,
  ) {
    this.logger.log(`获取Top10排行榜数据: metric=${metric}`);

    try {
      const data = await this.performanceService.getTopPerformers(
        {
          startDate,
          endDate,
          staffIds,
          dictIds,
          timeRange,
        },
        metric,
      );

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(
        `获取Top10排行榜数据失败: ${error.message}`,
        error.stack,
      );
      return {
        code: 500,
        message: '获取失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取任务类型列表
   */
  @Get('performance-comparison/task-types')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    this.logger.log('获取任务类型列表');
    return this.performanceService.getTaskTypes();
  }

  /**
   * 获取客服列表
   */
  @Get('performance-comparison/staff-list')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    this.logger.log('获取客服列表');
    return this.performanceService.getAllStaff();
  }
}
