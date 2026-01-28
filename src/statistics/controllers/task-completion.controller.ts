import { Controller, Get, Query, Render, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { TaskCompletionService } from '../services/task-completion.service';
import { TaskCompletionQueryDto } from '../dto/task-completion-query.dto';

/**
 * 任务完成情况统计控制器
 */
@ApiTags('任务完成情况统计')
@Controller('statistics/task-completion')
@UseGuards(AuthGuard)
export class TaskCompletionController {
  constructor(
    private readonly taskCompletionService: TaskCompletionService,
  ) {}

  /**
   * 渲染任务完成情况统计页面
   */
  @Get()
  @Render('statistics/task-completion')
  @ApiOperation({ summary: '任务完成情况统计页面' })
  async renderTaskCompletionPage(@Req() req: any) {
    return {
      session: req.session,
      user: req.session?.user,
    };
  }

  /**
   * 获取任务完成情况统计数据
   */
  @Get('data')
  @ApiOperation({ summary: '获取任务完成情况统计数据' })
  @ApiQuery({ name: 'timeRange', required: false, description: '时间范围' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiQuery({ name: 'dictIds', required: false, description: '任务类型ID列表' })
  @ApiQuery({ name: 'statuses', required: false, description: '完成状态列表' })
  async getTaskCompletionData(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('dictIds') dictIds?: string,
    @Query('statuses') statuses?: string,
  ) {
    const data =
      await this.taskCompletionService.getTaskCompletionStatistics({
        timeRange,
        startDate,
        endDate,
        dictIds,
        statuses,
      });
    return {
      code: 200,
      message: '获取成功',
      data,
    };
  }

  /**
   * 获取任务完成情况汇总统计
   */
  @Get('summary')
  @ApiOperation({ summary: '获取任务完成情况汇总统计' })
  @ApiQuery({ name: 'timeRange', required: false, description: '时间范围' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiQuery({ name: 'dictIds', required: false, description: '任务类型ID列表' })
  @ApiQuery({ name: 'statuses', required: false, description: '完成状态列表' })
  async getTaskCompletionSummary(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('dictIds') dictIds?: string,
    @Query('statuses') statuses?: string,
  ) {
    const data = await this.taskCompletionService.getTaskCompletionSummary({
      timeRange,
      startDate,
      endDate,
      dictIds,
      statuses,
    });
    return {
      code: 200,
      message: '获取成功',
      data,
    };
  }

  /**
   * 获取任务类型列表
   */
  @Get('task-types')
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    const data = await this.taskCompletionService.getTaskTypes();
    return data;
  }
}
