import { Controller, Get, Query, Render, HttpException, HttpStatus, Req } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { ApiTags, ApiQuery } from '@nestjs/swagger';

@ApiTags('statistics')
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get()
  @Render('statistics/index')
  async getStatisticsPage(@Req() req) {
    return {
      session: req.session
    };
  }

  @Get('checkin-record')
  @Render('statistics/index')
  async getCheckinRecordPage(
    @Req() req,
    @Query('phone') phone?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('name') name?: string,
  ) {
    return {
      session: req.session,
      phone,
      startDate,
      endDate,
      name,
      autoQuery: !!phone || (!!startDate && !!endDate)
    };
  }

  @Get('data')
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'phone', required: false })
  @ApiQuery({ name: 'name', required: false })
  async getStatistics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('phone') phone?: string,
    @Query('name') name?: string,
  ) {
    try {
      if (!startDate || !endDate) {
        throw new HttpException('必须提供开始日期和结束日期', HttpStatus.BAD_REQUEST);
      }
      
      return await this.statisticsService.getStatistics({
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        phone,
        name,
      });
    } catch (error) {
      throw new HttpException(
        error.message || '获取统计数据失败',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
} 