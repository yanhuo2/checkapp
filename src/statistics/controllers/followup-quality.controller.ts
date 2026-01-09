import { Controller, Get, Query, Render, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { FollowupQualityService } from '../services/followup-quality.service';
import { Request } from 'express';

/**
 * 随访质量评估控制器
 */
@ApiTags('统计数据 - 随访质量评估')
@UseGuards(AuthGuard)
@Controller('statistics/followup-quality')
export class FollowupQualityController {
  constructor(
    private readonly followupQualityService: FollowupQualityService,
  ) {}

  /**
   * 渲染随访质量评估页面
   */
  @Get()
  @Render('statistics/followup-quality')
  @ApiOperation({ summary: '渲染随访质量评估页面' })
  async renderFollowupQualityPage(@Req() req: Request) {
    return {
      session: req.session,
      user: req.session.user,
      currentPage: 'statistics',
    };
  }

  /**
   * 获取随访质量统计数据
   */
  @Get('data')
  @ApiOperation({ summary: '获取随访质量统计数据' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'staffIds', required: false })
  @ApiQuery({ name: 'dictIds', required: false })
  async getFollowupQualityData(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
  ) {
    try {
      const data =
        await this.followupQualityService.getFollowupQualityStatistics({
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
        data: [],
      };
    }
  }

  /**
   * 获取随访质量汇总统计
   */
  @Get('summary')
  @ApiOperation({ summary: '获取随访质量汇总统计' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'staffIds', required: false })
  @ApiQuery({ name: 'dictIds', required: false })
  async getFollowupQualitySummary(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
  ) {
    try {
      const data = await this.followupQualityService.getFollowupQualitySummary({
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
   * 获取配合度分布
   */
  @Get('cooperation-distribution')
  @ApiOperation({ summary: '获取配合度分布' })
  @ApiQuery({ name: 'timeRange', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'staffIds', required: false })
  @ApiQuery({ name: 'dictIds', required: false })
  async getCooperationDistribution(
    @Query('timeRange') timeRange?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('staffIds') staffIds?: string,
    @Query('dictIds') dictIds?: string,
  ) {
    try {
      const data =
        await this.followupQualityService.getCooperationDistribution({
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
        data: [],
      };
    }
  }

  /**
   * 获取客服列表
   */
  @Get('staff-list')
  @ApiOperation({ summary: '获取客服列表' })
  async getStaffList() {
    return this.followupQualityService.getStaffList();
  }

  /**
   * 获取任务类型列表
   */
  @Get('task-types')
  @ApiOperation({ summary: '获取任务类型列表' })
  async getTaskTypes() {
    return this.followupQualityService.getTaskTypes();
  }
}
