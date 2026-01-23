import {
  Controller,
  Get,
  Render,
  Query,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MobileReportService } from '../services/mobile-report.service';

/**
 * 移动端统计控制器
 * 负责处理移动端统计报表相关功能
 */
@ApiTags('statistics-mobile')
@Controller('statistics')
export class MobileStatisticsController {
  private readonly logger = new Logger(MobileStatisticsController.name);
  constructor(private readonly mobileReportService: MobileReportService) {}

  /**
   * 渲染移动端统计报表入口页面
   */
  @Get('index')
  @Render('statistics/mobile-statistics-index')
  async renderStatisticsIndexPage(@Req() req) {
    this.logger.log('Rendering statistics index page');
    return { session: req.session };
  }

  /**
   * 渲染移动端随访统计页面
   */
  @Get('mobile-followup-statistics')
  @Render('statistics/mobile-followup-statistics')
  async renderMobileFollowupStatisticsPage(@Req() req) {
    this.logger.log('Rendering mobile-followup-statistics page');
    return { session: req.session };
  }

  /**
   * 移动端随访统计数据
   */
  @Get('mobile-followup-statistics/data')
  async getMobileFollowupStatisticsData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    const data = await this.mobileReportService.getMobileFollowupSummary({
      startDate,
      endDate,
      timeRange,
    });
    return { code: 200, message: '获取成功', data };
  }

  /**
   * 渲染移动端电话记录报表页面
   */
  @Get('mobile-tel-records')
  @Render('statistics/mobile-tel-records')
  async renderMobileTelRecordsPage(@Req() req) {
    this.logger.log('Rendering mobile-tel-records page');
    return { session: req.session };
  }

  /**
   * 移动端电话记录统计数据
   */
  @Get('mobile-tel-records/data')
  async getMobileTelRecordsData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('timeRange') timeRange?: string,
  ) {
    const data = await this.mobileReportService.getMobileTelRecordSummary({
      startDate,
      endDate,
      timeRange,
    });
    return { code: 200, message: '获取成功', data };
  }
}

