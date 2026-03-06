import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  BadRequestException,
  Req,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from "@nestjs/swagger";
import { FollowupTaskService } from "./followup-task.service";
import { CreateFollowupTaskDto } from "./dto/create-followup-task.dto";
import { UpdateFollowupTaskDto } from "./dto/update-followup-task.dto";
import { FollowupTaskFilterDto } from "./dto/followup-task-filter.dto";
import { FollowupTaskStatisticsDto } from "./dto/followup-task-statistics.dto";
import { BatchAssignDto } from "./dto/batch-assign.dto";
import { FollowupTask } from "./entities/followup-task.entity";
import { AuthGuard } from "../auth/auth.guard";
import { FollowupTaskGeneratorService } from "./services/followup-task-generator.service";

@ApiTags("随访任务管理")
@Controller("followup-task")
@UseGuards(AuthGuard)
export class FollowupTaskController {
  constructor(
    private readonly FollowupTaskService: FollowupTaskService,
    private readonly followupTaskGeneratorService: FollowupTaskGeneratorService
  ) {}

  @Post()
  @ApiOperation({ summary: "创建新的随访任务" })
  @ApiResponse({ status: 201, description: "创建成功", type: FollowupTask })
  async create(
    @Body() createFollowupTaskDto: CreateFollowupTaskDto
  ): Promise<FollowupTask> {
    return this.FollowupTaskService.create(createFollowupTaskDto);
  }

  @Get()
  @ApiOperation({ summary: "获取所有随访任务" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findAll(): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findAll();
  }

  @Get("with-customer")
  @ApiOperation({ summary: "获取所有随访任务（包含客户信息）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
  })
  async findAllWithCustomer(): Promise<any[]> {
    return this.FollowupTaskService.findAllWithCustomer();
  }

  @Get("with-customer/filtered")
  @ApiOperation({ summary: "根据筛选条件获取随访任务（包含客户信息）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
  })
  async findAllWithCustomerFiltered(
    @Query() filterDto: FollowupTaskFilterDto
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    return this.FollowupTaskService.findAllWithCustomerFiltered(filterDto);
  }

  @Get("categories/statistics")
  @ApiOperation({ summary: "获取分类统计数据（按日期和任务类型分组）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
  })
  async getCategoriesStatistics(@Query() filterDto: FollowupTaskStatisticsDto) {
    return this.FollowupTaskService.getCategoriesStatistics(filterDto);
  }

  @Get("by-date-range")
  @ApiOperation({ summary: "按时间范围获取随访任务" })
  @ApiQuery({ name: "startDate", description: "开始时间", required: true })
  @ApiQuery({ name: "endDate", description: "结束时间", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findByDateRange(
    @Query("startDate") startDate: string,
    @Query("endDate") endDate: string
  ): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findByDateRange(
      new Date(startDate),
      new Date(endDate)
    );
  }

  @Get("by-staff")
  @ApiOperation({ summary: "按员工ID获取随访任务" })
  @ApiQuery({ name: "staffId", description: "员工ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findByStaffId(
    @Query("staffId") staffId: string
  ): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findByStaffId(+staffId);
  }

  @Get("by-dict")
  @ApiOperation({ summary: "按字典ID获取随访任务" })
  @ApiQuery({ name: "dictId", description: "字典ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findByDictId(@Query("dictId") dictId: string): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findByDictId(+dictId);
  }

  @Get("by-status")
  @ApiOperation({ summary: "按状态获取随访任务" })
  @ApiQuery({ name: "status", description: "状态", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findByStatus(@Query("status") status: string): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findByStatus(status);
  }

  @Get("by-customer")
  @ApiOperation({ summary: "按客户ID获取随访任务" })
  @ApiQuery({ name: "customerId", description: "客户ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTask],
  })
  async findByCustomerId(
    @Query("customerId") customerId: string
  ): Promise<FollowupTask[]> {
    return this.FollowupTaskService.findByCustomerId(+customerId);
  }

  @Get("latest-by-customer/:customerId")
  @ApiOperation({ summary: "获取客户最新订单的随访任务信息" })
  @ApiParam({ name: "customerId", description: "客户ID" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    schema: {
      type: "object",
      properties: {
        orderId: { type: "number", description: "订单ID" },
        orderCode: { type: "string", description: "订单编号" },
        orderTime: { type: "string", description: "订单时间" },
        taskId: { type: "number", description: "随访任务ID", nullable: true },
        dictId: { type: "number", description: "任务字典ID", nullable: true },
        taskName: { type: "string", description: "任务名称", nullable: true },
        taskCode: { type: "string", description: "任务代码", nullable: true },
        taskStatus: { type: "string", description: "任务状态", nullable: true },
      },
    },
  })
  @ApiResponse({ status: 404, description: "未找到客户订单" })
  async getLatestTaskByCustomerId(@Param("customerId") customerId: string) {
    return this.FollowupTaskService.getLatestTaskByCustomerId(+customerId);
  }

  @Get("statistics")
  @ApiOperation({ summary: "获取任务统计信息" })
  @ApiQuery({ name: "staffId", description: "员工ID", required: false })
  @ApiResponse({ status: 200, description: "获取成功" })
  async getTasksStatistics(@Query("staffId") staffId?: string) {
    return this.FollowupTaskService.getTasksStatistics(
      staffId ? +staffId : undefined
    );
  }

  @Get("dict-statistics")
  @ApiOperation({ summary: "获取任务字典统计信息" })
  @ApiResponse({ status: 200, description: "获取成功" })
  async getDictStatistics() {
    return this.FollowupTaskService.getDictStatistics();
  }

  @Get(":id")
  @ApiOperation({ summary: "获取指定ID的随访任务详情" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "获取成功", type: FollowupTask })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async findOne(@Param("id") id: string): Promise<FollowupTask> {
    return this.FollowupTaskService.findOne(+id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "更新指定ID的随访任务" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "更新成功", type: FollowupTask })
  @ApiResponse({ status: 404, description: "任务不存在" })
  @ApiResponse({ status: 400, description: "验证失败" })
  @ApiResponse({ status: 403, description: "权限不足" })
  async update(
    @Param("id") id: string,
    @Body() updateFollowupTaskDto: UpdateFollowupTaskDto,
    @Req() req: any
  ): Promise<{
    code: number;
    message: string;
    data: FollowupTask;
  }> {
    try {
      // 权限检查：只有管理员可以编辑随访任务
      const positionId = req.session?.positionId;
      const userRole = req.session?.userRole;
      const userId = req.session?.userId;

      const isAdmin =
        positionId === 1 || userId === 1 || userRole?.includes("管理员");

      if (!isAdmin) {
        throw new ForbiddenException("只有管理员可以编辑随访任务");
      }

      const operatorName = req.session?.userName || req.session?.Name || null;
      const operatorRole = req.session?.userRole || null;
      const clientIp = req.ip || (req.headers && (req.headers["x-forwarded-for"] || req.connection?.remoteAddress)) || null;
      const userAgent = (req.headers && (req.headers["user-agent"] as string)) || null;
      const operatorId = req.session?.userId || null;

      const updatedTask = await this.FollowupTaskService.update(
        +id,
        updateFollowupTaskDto,
        operatorName,
        operatorRole,
        clientIp,
        userAgent,
        operatorId
      );
      return {
        code: 200,
        message: "更新成功",
        data: updatedTask,
      };
    } catch (error) {
      console.error("更新随访任务失败:", error);

      // 如果是验证错误，返回400状态码
      if (
        error.message &&
        (error.message.includes("时间") ||
          error.message.includes("不能为空") ||
          error.message.includes("必须"))
      ) {
        throw new BadRequestException({
          code: 400,
          message: error.message,
          error: "Validation Error",
        });
      }

      // 其他错误继续抛出
      throw error;
    }
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "更新指定ID的随访任务状态" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiQuery({ name: "status", description: "状态", required: true })
  @ApiQuery({
    name: "sessionId",
    description: "通话会话ID（可选）",
    required: false,
  })
  @ApiResponse({ status: 200, description: "更新成功", type: FollowupTask })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async updateStatus(
    @Param("id") id: string,
    @Query("status") status: string,
    @Query("sessionId") sessionId: string,
    @Req() req: any
  ): Promise<FollowupTask> {
    // 从会话中获取当前用户ID
    const currentUserId = req.session?.userId;

    if (!currentUserId) {
      throw new UnauthorizedException("用户未登录或会话已失效");
    }

    // 传递更多上下文（操作人姓名/角色、客户端IP、UA）以便后端记录审计日志
    const operatorName = req.session?.userName || req.session?.Name || null;
    const operatorRole = req.session?.userRole || null;
    const clientIp = req.ip || (req.headers && (req.headers["x-forwarded-for"] || req.connection?.remoteAddress)) || null;
    const userAgent = (req.headers && (req.headers["user-agent"] as string)) || null;

    return this.FollowupTaskService.updateStatus(
      +id,
      status,
      currentUserId,
      sessionId,
      operatorName,
      operatorRole,
      clientIp,
      userAgent
    );
  }

  @Delete(":id")
  @ApiOperation({ summary: "删除指定ID的随访任务" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "任务不存在" })
  @ApiResponse({ status: 403, description: "权限不足" })
  async remove(@Param("id") id: string, @Req() req: any): Promise<void> {
    // 权限检查：只有管理员可以删除随访任务
    const positionId = req.session?.positionId;
    const userRole = req.session?.userRole;
    const userId = req.session?.userId;

    const isAdmin =
      positionId === 1 || userId === 1 || userRole?.includes("管理员");

    if (!isAdmin) {
      throw new ForbiddenException("只有管理员可以删除随访任务");
    }

    return this.FollowupTaskService.remove(+id);
  }

  @Post("batch-create")
  @ApiOperation({ summary: "批量创建随访任务" })
  @ApiResponse({ status: 201, description: "批量创建成功" })
  @ApiResponse({ status: 400, description: "请求参数错误" })
  async batchCreate(@Body() batchCreateDto: any): Promise<{
    successCount: number;
    failedCount: number;
    totalCount: number;
    message: string;
  }> {
    return this.FollowupTaskService.batchCreate(batchCreateDto);
  }

  @Post("batch-assign")
  @ApiOperation({ summary: "批量分配任务给健管师" })
  @ApiResponse({
    status: 200,
    description: "批量分配成功",
    schema: {
      type: "object",
      properties: {
        updated: { type: "number", description: "更新数量" },
        message: { type: "string", description: "提示信息" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "请求参数错误" })
  async batchAssign(@Body() batchAssignDto: BatchAssignDto): Promise<{
    updated: number;
    message: string;
  }> {
    return this.FollowupTaskService.batchAssign(batchAssignDto);
  }

  @Post("batch-assign-v2")
  @ApiOperation({ summary: "批量分配任务V2 - 支持多健管师" })
  @ApiResponse({
    status: 200,
    description: "批量分配成功",
    schema: {
      type: "object",
      properties: {
        updated: { type: "number", description: "更新数量" },
        message: { type: "string", description: "提示信息" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "请求参数错误" })
  async batchAssignV2(@Body() batchAssignV2Dto: any): Promise<{
    updated: number;
    message: string;
  }> {
    return this.FollowupTaskService.batchAssignV2(batchAssignV2Dto.assignments);
  }

  @Post("batch-unassign")
  @ApiOperation({ summary: "批量取消任务分配" })
  @ApiResponse({
    status: 200,
    description: "批量取消分配成功",
    schema: {
      type: "object",
      properties: {
        updated: { type: "number", description: "更新数量" },
        message: { type: "string", description: "提示信息" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "请求参数错误" })
  async batchUnassign(@Body() body: { task_ids: number[] }): Promise<{
    updated: number;
    message: string;
  }> {
    return this.FollowupTaskService.batchUnassign(body.task_ids);
  }

  @Post("generate-followup-task")
  @ApiOperation({ summary: "生成随访任务" })
  @ApiResponse({ status: 200, description: "生成成功" })
  async generateFollowupTask(@Body() body: { orderId: number }) {
    return this.followupTaskGeneratorService.generateFollowupTask(body.orderId);
  }

  @Post("check-merged-task-priority")
  @ApiOperation({ summary: "检查合并任务的优先级问题（不修复，仅查看）" })
  @ApiResponse({
    status: 200,
    description: "检查成功",
    schema: {
      type: "object",
      properties: {
        totalMergedTasks: { type: "number", description: "合并任务总数" },
        inconsistentCount: { type: "number", description: "优先级不一致的任务数" },
        details: {
          type: "array",
          description: "不一致的任务详情",
          items: {
            type: "object",
            properties: {
              taskId: { type: "number" },
              customerId: { type: "number" },
              currentDictId: { type: "number" },
              currentDictName: { type: "string" },
              currentPriority: { type: "number" },
              highestPriorityDictId: { type: "number" },
              highestPriorityDictName: { type: "string" },
              highestPriority: { type: "number" },
              sourceCount: { type: "number" },
              sources: { type: "array" },
            },
          },
        },
      },
    },
  })
  async checkMergedTaskPriority(): Promise<{
    totalMergedTasks: number;
    inconsistentCount: number;
    details: any[];
  }> {
    return this.FollowupTaskService.checkMergedTaskPriority();
  }

  @Post("fix-merged-task-priority")
  @ApiOperation({ summary: "修复合并任务的优先级 - 将dict_id更新为最高优先级的任务类型" })
  @ApiResponse({
    status: 200,
    description: "修复成功",
    schema: {
      type: "object",
      properties: {
        checkedCount: { type: "number", description: "检查的任务数量" },
        fixedCount: { type: "number", description: "修复的任务数量" },
        details: {
          type: "array",
          description: "修复详情",
          items: {
            type: "object",
            properties: {
              taskId: { type: "number" },
              customerId: { type: "number" },
              oldDictId: { type: "number" },
              oldDictName: { type: "string" },
              oldPriority: { type: "number" },
              newDictId: { type: "number" },
              newDictName: { type: "string" },
              newPriority: { type: "number" },
              sourceCount: { type: "number" },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: "权限不足" })
  async fixMergedTaskPriority(): Promise<{
    checkedCount: number;
    fixedCount: number;
    details: any[];
  }> {
    return this.FollowupTaskService.fixMergedTaskPriority();
  }

  @Post("generate-ab-class-tasks")
  @ApiOperation({
    summary: "为 AB 类异常客户创建或合并重要异常结果随访任务",
    description: "扫描 abnormal_classification_batch，为尚未创建 AB 类随访任务的订单创建任务，或将 AB 类合并到同日已有任务（根据 merge_priority 升级）。可传 orderId 只处理单条。",
  })
  @ApiResponse({ status: 200, description: "处理完成" })
  async generateABClassTasks(
    @Body() body: { orderId?: number } = {}
  ): Promise<{
    success: boolean;
    processed: number;
    created: number;
    merged: number;
    skipped: number;
    details: Array<{ customerId: number; customerName: string; orderId: number; action: string; taskId: number }>;
  }> {
    return this.FollowupTaskService.generateABClassTasks(body.orderId);
  }

  @Post("sync-ab-referral-reasons")
  @ApiOperation({
    summary: "为所有 AB 类异常订单补录转诊原因",
    description: "扫描 abnormal_classification_batch，为尚未同步转诊原因（source=ab_classification）的订单补录对应转诊原因，幂等操作。",
  })
  @ApiResponse({ status: 200, description: "同步完成" })
  async syncAbReferralReasons(): Promise<{ synced: number; skipped: number }> {
    return this.FollowupTaskService.syncAllABReferralReasons();
  }
}
