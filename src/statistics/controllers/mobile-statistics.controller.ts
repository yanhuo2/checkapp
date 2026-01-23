import {
  Controller,
  Get,
  Render,
  Query,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CustomerServiceWorkloadService } from '../services/customer-service-workload.service';
import { TaskCompletionService } from '../services/task-completion.service';
import { CallConnectionService } from '../services/call-connection.service';
import { FollowupQualityService } from '../services/followup-quality.service';
import { FollowupDetailService } from '../services/followup-detail.service';
import { ReexamStatisticsService } from '../services/reexam-statistics.service';
import { SystemConfigService } from '../../system-config/system-config.service';

/**
 * 移动端统计控制器
 * 负责处理移动端统计报表相关功能
 */
@ApiTags('statistics-mobile')
@Controller('statistics/mobile')
export class MobileStatisticsController {
  private readonly logger = new Logger(MobileStatisticsController.name);

  constructor(
    private readonly workloadService: CustomerServiceWorkloadService,
    private readonly taskCompletionService: TaskCompletionService,
    private readonly callConnectionService: CallConnectionService,
    private readonly followupQualityService: FollowupQualityService,
    private readonly followupDetailService: FollowupDetailService,
    private readonly reexamStatisticsService: ReexamStatisticsService,
    private readonly systemConfigService: SystemConfigService,
  ) {}

  /**
   * 渲染移动端统计报表入口页面
   */
  @Get('index')
  @Render('statistics/mobile-index')
  async renderMobileIndexPage(@Req() req) {
    this.logger.log('Rendering mobile statistics index page');
    
    // 从数据库获取医院名称
    let hospitalName = 'XXX医院';
    try {
      const hospitalConfig = await this.systemConfigService.getConfigValue('org.hospital_name');
      if (hospitalConfig) {
        hospitalName = hospitalConfig;
      }
    } catch (error) {
      this.logger.warn('获取医院名称失败，使用默认值', error);
    }
    
    return { 
      session: req.session,
      hospitalName: hospitalName
    };
  }

  /**
   * 渲染移动端客服工作量汇总表
   */
  @Get('workload')
  @Render('statistics/mobile-workload')
  async renderMobileWorkloadPage(@Req() req) {
    this.logger.log('Rendering mobile workload page');
    return { session: req.session };
  }

  /**
   * 渲染移动端任务完成情况统计报表
   */
  @Get('task-completion')
  @Render('statistics/mobile-task-completion')
  async renderMobileTaskCompletionPage(@Req() req) {
    this.logger.log('Rendering mobile task completion page');
    return { session: req.session };
  }

  /**
   * 渲染移动端电话接通率分析报表
   */
  @Get('call-connection')
  @Render('statistics/mobile-call-connection')
  async renderMobileCallConnectionPage(@Req() req) {
    this.logger.log('Rendering mobile call connection page');
    return { session: req.session };
  }

  /**
   * 渲染移动端随访质量评估报表
   */
  @Get('followup-quality')
  @Render('statistics/mobile-followup-quality')
  async renderMobileFollowupQualityPage(@Req() req) {
    this.logger.log('Rendering mobile followup quality page');
    return { session: req.session };
  }

  /**
   * 渲染移动端随访明细表
   */
  @Get('followup-detail')
  @Render('statistics/mobile-followup-detail')
  async renderMobileFollowupDetailPage(@Req() req) {
    this.logger.log('Rendering mobile followup detail page');
    return { session: req.session };
  }

  /**
   * 渲染移动端复查情况统计表
   */
  @Get('reexam-statistics')
  @Render('statistics/mobile-reexam-statistics')
  async renderMobileReexamStatisticsPage(@Req() req) {
    this.logger.log('Rendering mobile reexam statistics page');
    return { session: req.session };
  }

  /**
   * 渲染移动端复查明细页面
   */
  @Get('reexam-detail')
  @Render('statistics/mobile-reexam-detail')
  async renderMobileReexamDetailPage(@Req() req) {
    this.logger.log('Rendering mobile reexam detail page');
    return { session: req.session };
  }
}

