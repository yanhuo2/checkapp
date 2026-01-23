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
import { TimeTrendService } from '../services/time-trend.service';

/**
 * 时间趋势分析控制器
 * 负责处理时间趋势分析相关的请求
 */
@ApiTags('statistics-time-trend')
@Controller('statistics')
export class TimeTrendController {
  private readonly logger = new Logger(TimeTrendController.name);

  constructor(private readonly timeTrendService: TimeTrendService) {}

  /**
   * 渲染时间趋势分析报表页面
   */
  @Get('time-trend')
  @UseGuards(AuthGuard)
  @Render('statistics/time-trend')
  async renderTimeTrendPage(@Req() req) {
    this.logger.log('Rendering time-trend page');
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
   * 获取时间趋势数据
   */
  @Get('time-trend/data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取时间趋势数据' })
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
    description: '时间范围：today/thisWeek/thisMonth/lastMonth/last30Days/thisQuarter/thisYear',
  })
  @ApiQuery({
    name: 'granularity',
    required: false,
    description: '时间粒度：hour/day/week/month',
  })
  async getTrendData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('granularity') granularity?: 'hour' | 'day' | 'week' | 'month',
  ) {
    this.logger.log(
      `获取时间趋势数据: startDate=${startDate}, endDate=${endDate}, staffIds=${staffIds}, dictIds=${dictIds}, timeRange=${timeRange}, granularity=${granularity}`,
    );

    try {
      const data = await this.timeTrendService.getTimeTrend({
        startDate,
        endDate,
        staffIds,
        dictIds,
        timeRange,
        granularity,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(
        `获取时间趋势数据失败: ${error.message}`,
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
   * 获取同比环比数据
   */
  @Get('time-trend/comparison')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取同比环比数据' })
  @ApiQuery({
    name: 'comparisonType',
    required: false,
    description: '对比类型：yoy(同比)/mom(月环比)/wow(周环比)',
  })
  async getComparisonData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('comparisonType') comparisonType?: 'yoy' | 'mom' | 'wow',
  ) {
    this.logger.log(`获取同比环比数据: comparisonType=${comparisonType}`);

    try {
      const data = await this.timeTrendService.getComparison({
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
      this.logger.error(`获取同比环比数据失败: ${error.message}`, error.stack);
      return {
        code: 500,
        message: '获取失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取任务分布统计（用于饼图）
   */
  @Get('time-trend/task-distribution')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取任务分布统计' })
  async getTaskDistribution(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    this.logger.log('获取任务分布统计');

    try {
      const data = await this.timeTrendService.getTaskDistribution({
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
      this.logger.error(
        `获取任务分布统计失败: ${error.message}`,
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
   * 获取日历热力图数据
   */
  @Get('time-trend/calendar-heatmap')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取日历热力图数据' })
  async getCalendarHeatmap(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    this.logger.log('获取日历热力图数据');

    try {
      const data = await this.timeTrendService.getCalendarHeatmap({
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
      this.logger.error(
        `获取日历热力图数据失败: ${error.message}`,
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
  @Get('time-trend/task-types')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    this.logger.log('获取任务类型列表');
    return this.timeTrendService.getTaskTypes();
  }

  /**
   * 获取客服列表
   */
  @Get('time-trend/staff-list')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    this.logger.log('获取客服列表');
    return this.timeTrendService.getAllStaff();
  }
}
