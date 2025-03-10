import { Controller, Get, Query, Render, Req, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { AuthGuard } from '../auth/auth.guard';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';

@ApiTags('statistics')
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  // 渲染统计页面
  @Get()
  @UseGuards(AuthGuard)
  @Render('Statistics')
  async renderStatisticsPage(@Req() req) {
    return { session: req.session };
  }

  // 获取统计数据API
  @Get('data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取统计数据' })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getStatisticsData(
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const totalUsers = await this.statisticsService.getTotalUsers(managementType);
    const activeUsers = await this.statisticsService.getActiveUsers(managementType, startDate, endDate);
    const dailyActiveUsers = await this.statisticsService.getDailyActiveUsers(managementType, endDate);
    const genderDistribution = await this.statisticsService.getGenderDistribution(managementType, startDate, endDate);

    return {
      totalUsers,
      activeUsers,
      dailyActiveUsers,
      genderDistribution,
    };
  }

  // 获取用户详情API
  @Get('users')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取用户详情' })
  @ApiQuery({ name: 'type', required: true })
  @ApiQuery({ name: 'gender', required: false })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getUserDetails(
    @Query('type') type: string,
    @Query('gender') gender?: string,
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    let users = [];

    if (type === 'total') {
      users = await this.statisticsService.getTotalUserDetails(managementType);
    } else if (type === 'active') {
      users = await this.statisticsService.getActiveUserDetails(managementType, startDate, endDate);
    } else if (type === 'daily') {
      users = await this.statisticsService.getDailyActiveUserDetails(managementType, endDate);
    } else if (type === 'gender') {
      users = await this.statisticsService.getUserDetailsByGender(gender, managementType, startDate, endDate);
    }

    return { users };
  }
} 