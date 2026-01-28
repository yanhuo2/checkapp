import { Controller, Get, Query, Render, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { CallConnectionService } from '../services/call-connection.service';
import { Request } from 'express';

/**
 * 电话接通率分析控制器
 */
@ApiTags('统计数据 - 电话接通率分析')
@UseGuards(AuthGuard)
@Controller('statistics/call-connection')
export class CallConnectionController {
  constructor(
    private readonly callConnectionService: CallConnectionService,
  ) {}

  /**
   * 渲染电话接通率分析页面
   */
  @Get()
  @Render('statistics/call-connection')
  @ApiOperation({ summary: '渲染电话接通率分析页面' })
  async renderCallConnectionPage(@Req() req: Request) {
    return {
      session: req.session,
      user: req.session.user,
      currentPage: 'statistics',
    };
  }

  /**
   * 获取电话接通率统计数据
   */
  @Get('data')
  @ApiOperation({ summary: '获取电话接通率统计数据' })
  @ApiQuery({ name: 'timeRange', required: false, description: '时间范围' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiQuery({ name: 'staffIds', required: false, description: '客服ID列表' })
  @ApiQuery({ name: 'dictIds', required: false, description: '任务类型ID列表' })
  @ApiQuery({ name: 'granularity', required: false, description: '统计粒度' })
  async getCallConnectionData(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
    @Query('granularity') granularity?: string,
  ) {
    try {
      const data =
        await this.callConnectionService.getCallConnectionStatistics({
          timeRange,
          startDate,
          endDate,
          staffIds,
          dictIds,
          granularity,
        });
      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message,
        data: [],
      };
    }
  }

  /**
   * 获取电话接通率汇总统计
   */
  @Get('summary')
  @ApiOperation({ summary: '获取电话接通率汇总统计' })
  @ApiQuery({ name: 'timeRange', required: false, description: '时间范围' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiQuery({ name: 'staffIds', required: false, description: '客服ID列表' })
  @ApiQuery({ name: 'dictIds', required: false, description: '任务类型ID列表' })
  async getCallConnectionSummary(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
  ) {
    try {
      const data = await this.callConnectionService.getCallConnectionSummary({
        timeRange,
        startDate,
        endDate,
        staffIds,
        dictIds,
      });
      return {
        code: 200,
        message: '获取成功',
        data,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message,
        data: null,
      };
    }
  }

  /**
   * 获取客服列表
   */
  @Get('staff-list')
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    return this.callConnectionService.getStaffList();
  }

  /**
   * 获取任务类型列表
   */
  @Get('task-types')
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    return this.callConnectionService.getTaskTypes();
  }
}
