import {
  Controller,
  Get,
  Render,
  Req,
  UseGuards,
  Logger,
  Param,
  Query,
} from "@nestjs/common";
import { StatisticsService } from "./statistics.service";
import { AuthGuard } from "../auth/auth.guard";
import { ApiTags, ApiOperation, ApiQuery } from "@nestjs/swagger";
import { DataSource } from "typeorm";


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

  constructor(
    private readonly statisticsService: StatisticsService,
    private readonly dataSource: DataSource
  ) {}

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



 
 

 
 



  // 渲染随访任务修改记录页面
  @Get("followup-operation-log")
  @UseGuards(AuthGuard)
  @Render("statistics/followup-operation-log")
  async renderFollowupOperationLogPage(@Req() req) {
    this.logger.log("Rendering followup-operation-log page");
    return { session: req.session, currentPage: "followup-operation-log" };
  }

  // 获取随访任务修改记录数据（分页）
  @Get("followup-operation-log/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访任务修改记录（分页）" })
  async getFollowupOperationLogData(
    @Query("page") page = "1",
    @Query("pageSize") pageSize = "10",
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    const p = Math.max(1, parseInt(page as string, 10) || 1);
    // enforce fixed page size of 10
    const ps = 10;
    const offset = (p - 1) * ps;

    // build where clause for create_time filtering
    let whereClause = "";
    const params: any[] = [];
    if (startDate) {
      whereClause += " AND create_time >= ?";
      params.push(startDate + " 00:00:00");
    }
    if (endDate) {
      whereClause += " AND create_time <= ?";
      params.push(endDate + " 23:59:59");
    }

    const query = `
      SELECT id, task_id, operator_id, operator_name, description, create_time
      FROM Followup_Task_Operation_Log
      WHERE 1=1 ${whereClause}
      ORDER BY create_time DESC
      LIMIT ? OFFSET ?
    `;
    const countQuery = `SELECT COUNT(*) as total FROM Followup_Task_Operation_Log WHERE 1=1 ${whereClause}`;

    try {
      const items = await this.dataSource.query(query, [...params, ps, offset]);
      const countRes = await this.dataSource.query(countQuery, params);
      const total = countRes && countRes[0] ? Number(countRes[0].total) : 0;
      return {
        code: 200,
        message: "ok",
        data: {
          items,
          page: p,
          pageSize: ps,
          total,
          totalPages: Math.ceil(total / ps),
        },
      };
    } catch (error) {
      this.logger.error("获取随访任务修改记录失败", error.stack);
      return { code: 500, message: "查询失败", error: error.message };
    }
  }

  // 获取指定随访任务的操作记录（按时间正序）
  @Get("followup-operation-log/task/:taskId")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取指定随访任务的操作记录（按时间正序）" })
  async getFollowupOperationLogsByTask(@Param("taskId") taskId: string) {
    if (!taskId) {
      return { code: 400, message: "taskId 必填" };
    }
    const query = `
      SELECT id, task_id, operator_id, operator_name, description, create_time
      FROM Followup_Task_Operation_Log
      WHERE task_id = ?
      ORDER BY create_time ASC
    `;
    try {
      const items = await this.dataSource.query(query, [taskId]);
      return { code: 200, message: "ok", data: items || [] };
    } catch (error) {
      this.logger.error(
        `获取随访任务 ${taskId} 的操作记录失败`,
        error.stack
      );
      return { code: 500, message: "查询失败", error: error.message };
    }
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
