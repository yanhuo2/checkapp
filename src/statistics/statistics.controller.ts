import {
  Controller,
  Get,
  Render,
  Req,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { AuthGuard } from '../auth/auth.guard';
import { ApiTags } from '@nestjs/swagger';

/**
 * 统计控制器（保留旧路由以兼容）
 * 注意：大部分功能已迁移到子控制器中
 * - 打卡统计: CheckinStatisticsController
 * - 移动端统计: MobileStatisticsController
 * - 随访统计: FollowupStatisticsController
 */
@ApiTags('statistics')
@Controller('statistics')
export class StatisticsController {
  private readonly logger = new Logger(StatisticsController.name);

  constructor(private readonly statisticsService: StatisticsService) {}

  /**
   * 渲染统计报表入口页面（移动端）
   * 已迁移到 MobileStatisticsController
   * 此处保留以兼容旧链接
   */
  @Get('index')
  @Render('statistics/mobile-statistics-index')
  async renderStatisticsIndexPage(@Req() req) {
    this.logger.log('Rendering statistics index page (legacy route)');
    return { session: req.session };
  }

  // ===== 审核报表统计路由 =====

  /**
   * 渲染审核报表统计页面
   * GET /statistics/audit-report
   */
  @Get("audit-report")
  @Render("statistics/audit-report")
  async renderAuditReportPage(@Req() req) {
    this.logger.log("Rendering audit-report page");
    return {
      session: req.session,
      user: {
        id: req.session?.["userId"] || null,
        name: req.session?.["userName"] || "用户",
        role: req.session?.["userRole"] || "健管师",
      },
      currentPage: "statistics",
      systemConfig: {},
    };
  }
}
