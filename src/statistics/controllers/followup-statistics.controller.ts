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
import { CustomerServiceWorkloadService } from '../services/customer-service-workload.service';

/**
 * 随访统计控制器
 * 负责处理随访相关的统计功能
 */
@ApiTags('statistics-followup')
@Controller('statistics')
export class FollowupStatisticsController {
  private readonly logger = new Logger(FollowupStatisticsController.name);

  constructor(
    private readonly workloadService: CustomerServiceWorkloadService,
  ) {}

  /**
   * 渲染客服工作量汇总表页面
   */
  @Get('customer-service-workload')
  @UseGuards(AuthGuard)
  @Render('statistics/customer-service-workload')
  async renderCustomerServiceWorkloadPage(@Req() req) {
    this.logger.log('Rendering customer-service-workload page');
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
   * 获取客服工作量统计数据
   */
  @Get('customer-service-workload/data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服工作量统计数据' })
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
    description: '时间范围：day/week/month/custom',
  })
  async getWorkloadData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: 'day' | 'week' | 'month' | 'custom',
  ) {
    this.logger.log(
      `获取客服工作量统计数据: startDate=${startDate}, endDate=${endDate}, staffIds=${staffIds}, dictIds=${dictIds}, timeRange=${timeRange}`,
    );

    try {
      const data = await this.workloadService.getWorkloadStatistics({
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
        `获取客服工作量统计数据失败: ${error.message}`,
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
   * 获取汇总统计数据
   */
  @Get('customer-service-workload/summary')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取汇总统计数据' })
  async getSummaryData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('timeRange') timeRange?: 'day' | 'week' | 'month' | 'custom',
  ) {
    this.logger.log('获取汇总统计数据');

    try {
      const data = await this.workloadService.getSummaryStatistics({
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
   * 获取任务类型列表
   */
  @Get('customer-service-workload/task-types')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    this.logger.log('获取任务类型列表');
    return this.workloadService.getTaskTypes();
  }

  /**
   * 获取客服列表
   */
  @Get('customer-service-workload/staff-list')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    this.logger.log('获取客服列表');
    return this.workloadService.getAllStaff();
  }
}

