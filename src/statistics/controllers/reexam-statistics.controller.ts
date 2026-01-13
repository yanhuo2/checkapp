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
import { ReexamStatisticsService } from '../services/reexam-statistics.service';

/**
 * 复查情况统计控制器
 * 负责处理复查情况统计相关的请求
 */
@ApiTags('statistics-reexam')
@Controller('statistics')
export class ReexamStatisticsController {
  private readonly logger = new Logger(ReexamStatisticsController.name);

  constructor(
    private readonly reexamService: ReexamStatisticsService,
  ) {}

  /**
   * 渲染复查情况统计报表页面
   */
  @Get('reexam-statistics')
  @UseGuards(AuthGuard)
  @Render('statistics/reexam-statistics')
  async renderReexamStatisticsPage(@Req() req) {
    this.logger.log('Rendering reexam-statistics page');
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
   * 获取复查统计数据
   */
  @Get('reexam-statistics/data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取复查统计数据' })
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
    name: 'timeRange',
    required: false,
    description: '时间范围',
  })
  @ApiQuery({
    name: 'taskTypeIds',
    required: false,
    description: '任务类型ID，多个用逗号分隔',
  })
  async getReexamData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('taskTypeIds') taskTypeIds?: string,
  ) {
    this.logger.log(
      `获取复查统计数据: startDate=${startDate}, endDate=${endDate}, staffIds=${staffIds}, timeRange=${timeRange}, taskTypeIds=${taskTypeIds}`,
    );

    try {
      const data = await this.reexamService.getReexamStatistics({
        startDate,
        endDate,
        staffIds,
        timeRange,
        taskTypeIds,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(
        `获取复查统计数据失败: ${error.message}`,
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
   * 获取复查趋势数据
   */
  @Get('reexam-statistics/trend')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取复查趋势数据' })
  @ApiQuery({
    name: 'trendDimension',
    required: false,
    description: '趋势维度: day/month',
  })
  @ApiQuery({
    name: 'taskTypeIds',
    required: false,
    description: '任务类型ID，多个用逗号分隔',
  })
  async getTrendData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('trendDimension') trendDimension?: string,
    @Query('taskTypeIds') taskTypeIds?: string,
  ) {
    this.logger.log(`获取复查趋势数据: trendDimension=${trendDimension}, taskTypeIds=${taskTypeIds}`);

    try {
      const data = await this.reexamService.getReexamTrend({
        startDate,
        endDate,
        staffIds,
        timeRange,
        trendDimension,
        taskTypeIds,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(`获取复查趋势数据失败: ${error.message}`, error.stack);
      return {
        code: 500,
        message: '获取失败',
        error: error.message,
      };
    }
  }

  /**
   * 获取汇总统计数据
   */
  @Get('reexam-statistics/summary')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取汇总统计数据' })
  @ApiQuery({
    name: 'taskTypeIds',
    required: false,
    description: '任务类型ID，多个用逗号分隔',
  })
  async getSummaryData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('timeRange') timeRange?: string,
    @Query('taskTypeIds') taskTypeIds?: string,
  ) {
    this.logger.log('获取汇总统计数据');

    try {
      const data = await this.reexamService.getSummaryStatistics({
        startDate,
        endDate,
        staffIds,
        timeRange,
        taskTypeIds,
      });

      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      this.logger.error(
        `获取汇总统计数据失败: ${error.message}`,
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
   * 获取客服列表
   */
  @Get('reexam-statistics/staff-list')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    this.logger.log('获取客服列表');
    return this.reexamService.getAllStaff();
  }
}
