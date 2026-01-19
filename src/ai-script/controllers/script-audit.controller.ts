import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseIntPipe,
  Logger,
} from "@nestjs/common";
import { ScriptAuditService } from "../services/script-audit.service";
import { CreateScriptAuditDto } from "../dto/create-script-audit.dto";
import { QueryScriptAuditDto } from "../dto/query-script-audit.dto";
import {
  AuditStatisticsQueryDto,
  AuditRecordListQueryDto,
} from "../dto/audit-statistics.dto";

/**
 * 话术审核控制器
 */
@Controller("api/script-audit")
export class ScriptAuditController {
  private readonly logger = new Logger(ScriptAuditController.name);

  constructor(private readonly scriptAuditService: ScriptAuditService) {}

  /**
   * 创建话术审核记录
   * POST /api/script-audit
   */
  @Post()
  async createAudit(@Body() createAuditDto: CreateScriptAuditDto) {
    try {
      this.logger.log("接收到创建审核记录请求");
      const audit = await this.scriptAuditService.createAudit(createAuditDto);
      return {
        success: true,
        data: audit,
        message: "审核记录创建成功",
      };
    } catch (error) {
      this.logger.error(`创建审核记录失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "创建审核记录失败",
      };
    }
  }

  /**
   * 获取话术的所有审核记录
   * GET /api/script-audit/by-script/:scriptId
   */
  @Get("by-script/:scriptId")
  async getAuditsByScriptId(@Param("scriptId", ParseIntPipe) scriptId: number) {
    try {
      const audits =
        await this.scriptAuditService.getAuditsByScriptId(scriptId);
      return {
        success: true,
        data: audits,
        message: "获取审核记录成功",
      };
    } catch (error) {
      this.logger.error(`获取审核记录失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取审核记录失败",
      };
    }
  }

  /**
   * 获取随访任务的所有审核记录
   * GET /api/script-audit/by-task/:taskId
   */
  @Get("by-task/:taskId")
  async getAuditsByTaskId(@Param("taskId", ParseIntPipe) taskId: number) {
    try {
      const audits = await this.scriptAuditService.getAuditsByTaskId(taskId);
      return {
        success: true,
        data: audits,
        message: "获取任务审核记录成功",
      };
    } catch (error) {
      this.logger.error(`获取任务审核记录失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取任务审核记录失败",
      };
    }
  }

  /**
   * 获取话术的最新审核记录
   * GET /api/script-audit/latest/by-script/:scriptId
   */
  @Get("latest/by-script/:scriptId")
  async getLatestAuditByScriptId(
    @Param("scriptId", ParseIntPipe) scriptId: number
  ) {
    try {
      const audit =
        await this.scriptAuditService.getLatestAuditByScriptId(scriptId);
      return {
        success: true,
        data: audit,
        message: "获取最新审核记录成功",
      };
    } catch (error) {
      this.logger.error(`获取最新审核记录失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取最新审核记录失败",
      };
    }
  }

  /**
   * 获取随访任务的最新审核记录
   * GET /api/script-audit/latest/by-task/:taskId
   */
  @Get("latest/by-task/:taskId")
  async getLatestAuditByTaskId(@Param("taskId", ParseIntPipe) taskId: number) {
    try {
      const audit =
        await this.scriptAuditService.getLatestAuditByTaskId(taskId);
      return {
        success: true,
        data: audit,
        message: "获取任务最新审核记录成功",
      };
    } catch (error) {
      this.logger.error(
        `获取任务最新审核记录失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        message: error.message || "获取任务最新审核记录失败",
      };
    }
  }

  /**
   * 根据条件查询审核记录
   * GET /api/script-audit/query
   */
  @Get("query")
  async queryAudits(@Query() queryDto: QueryScriptAuditDto) {
    try {
      const audits = await this.scriptAuditService.queryAudits(queryDto);
      return {
        success: true,
        data: audits,
        message: "查询审核记录成功",
      };
    } catch (error) {
      this.logger.error(`查询审核记录失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "查询审核记录失败",
      };
    }
  }

  /**
   * 获取审核记录详情
   * GET /api/script-audit/:id
   */
  @Get(":id")
  async getAuditById(@Param("id", ParseIntPipe) id: number) {
    try {
      const audit = await this.scriptAuditService.getAuditById(id);
      return {
        success: true,
        data: audit,
        message: "获取审核记录详情成功",
      };
    } catch (error) {
      this.logger.error(`获取审核记录详情失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取审核记录详情失败",
      };
    }
  }

  /**
   * 获取审核统计信息
   * GET /api/script-audit/stats
   */
  @Get("stats/summary")
  async getAuditStats(@Query("auditorId", ParseIntPipe) auditorId?: number) {
    try {
      const stats = await this.scriptAuditService.getAuditStats(auditorId);
      return {
        success: true,
        data: stats,
        message: "获取审核统计信息成功",
      };
    } catch (error) {
      this.logger.error(`获取审核统计信息失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取审核统计信息失败",
      };
    }
  }

  /**
   * 获取详细的审核统计信息
   * GET /api/script-audit/statistics/detailed
   */
  @Get("statistics/detailed")
  async getDetailedStatistics(@Query() queryDto: AuditStatisticsQueryDto) {
    try {
      const stats =
        await this.scriptAuditService.getDetailedStatistics(queryDto);
      return {
        success: true,
        data: stats,
        message: "获取详细审核统计成功",
      };
    } catch (error) {
      this.logger.error(`获取详细审核统计失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取详细审核统计失败",
      };
    }
  }

  /**
   * 获取审核记录列表（带分页）
   * GET /api/script-audit/records/list
   */
  @Get("records/list")
  async getAuditRecordList(@Query() queryDto: AuditRecordListQueryDto) {
    try {
      const result = await this.scriptAuditService.getAuditRecordList(queryDto);
      return {
        success: true,
        data: result,
        message: "获取审核记录列表成功",
      };
    } catch (error) {
      this.logger.error(`获取审核记录列表失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取审核记录列表失败",
      };
    }
  }

  /**
   * 获取话术的审批状态
   * GET /api/script-audit/status/:scriptId
   */
  @Get("status/:scriptId")
  async getScriptApprovalStatus(
    @Param("scriptId", ParseIntPipe) scriptId: number
  ) {
    try {
      this.logger.log(`🔍 查询话术审批状态, scriptId=${scriptId}`);
      const status =
        await this.scriptAuditService.getScriptApprovalStatus(scriptId);
      this.logger.log(
        `✅ 返回审批状态: status=${status.status}, statusText=${status.statusText}`
      );
      return {
        success: true,
        data: status,
        message: "获取审批状态成功",
      };
    } catch (error) {
      this.logger.error(`获取审批状态失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message || "获取审批状态失败",
      };
    }
  }

  /**
   * 获取话术的审核历史时间线
   * GET /api/script-audit/timeline/:scriptId
   */
  @Get("timeline/:scriptId")
  async getScriptAuditTimeline(
    @Param("scriptId", ParseIntPipe) scriptId: number
  ) {
    try {
      const timeline =
        await this.scriptAuditService.getScriptAuditTimeline(scriptId);
      return {
        success: true,
        data: timeline,
        message: "获取审核历史时间线成功",
      };
    } catch (error) {
      this.logger.error(
        `获取审核历史时间线失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        message: error.message || "获取审核历史时间线失败",
      };
    }
  }

  /**
   * 获取客户特定随访类型的完整审核历史时间线(跨所有话术ID)
   * GET /api/script-audit/timeline/customer/:customerId/followup/:followupTypeId
   */
  @Get("timeline/customer/:customerId/followup/:followupTypeId")
  async getCustomerFollowupTimeline(
    @Param("customerId", ParseIntPipe) customerId: number,
    @Param("followupTypeId", ParseIntPipe) followupTypeId: number
  ) {
    try {
      const timeline =
        await this.scriptAuditService.getCustomerFollowupTimeline(
          customerId,
          followupTypeId
        );
      return {
        success: true,
        data: timeline,
        message: "获取客户随访完整时间线成功",
      };
    } catch (error) {
      this.logger.error(
        `获取客户随访完整时间线失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        message: error.message || "获取客户随访完整时间线失败",
      };
    }
  }
}
