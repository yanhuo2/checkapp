import {
  Controller,
  Get,
  Render,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/**
 * 随访统计控制器
 * 负责处理随访相关的统计功能
 */
@ApiTags('statistics-followup')
@Controller('statistics')
export class FollowupStatisticsController {
  private readonly logger = new Logger(FollowupStatisticsController.name);

  /**
   * 渲染客服工作量汇总表页面（暂时为空）
   */
  @Get('customer-service-workload')
  @Render('statistics/customer-service-workload')
  async renderCustomerServiceWorkloadPage(@Req() req) {
    this.logger.log('Rendering customer-service-workload page');
    return { session: req.session };
  }
}

