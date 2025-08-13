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
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from "@nestjs/swagger";
import { FollowupTaskNewService } from "./followup-task-new.service";
import { CreateFollowupTaskNewDto } from "./dto/create-followup-task-new.dto";
import { UpdateFollowupTaskNewDto } from "./dto/update-followup-task-new.dto";
import { FollowupTaskNew } from "./entities/followup-task-new.entity";
import { AuthGuard } from "../auth/auth.guard";

@ApiTags("随访任务管理")
@Controller("followup-task-new")
@UseGuards(AuthGuard)
export class FollowupTaskNewController {
  constructor(
    private readonly followupTaskNewService: FollowupTaskNewService
  ) {}

  @Post()
  @ApiOperation({ summary: "创建新的随访任务" })
  @ApiResponse({ status: 201, description: "创建成功", type: FollowupTaskNew })
  async create(
    @Body() createFollowupTaskNewDto: CreateFollowupTaskNewDto
  ): Promise<FollowupTaskNew> {
    return this.followupTaskNewService.create(createFollowupTaskNewDto);
  }

  @Get()
  @ApiOperation({ summary: "获取所有随访任务" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskNew],
  })
  async findAll(): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findAll();
  }

  @Get("with-customer")
  @ApiOperation({ summary: "获取所有随访任务（包含客户信息）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
  })
  async findAllWithCustomer(): Promise<any[]> {
    return this.followupTaskNewService.findAllWithCustomer();
  }

  @Get("by-date-range")
  @ApiOperation({ summary: "按时间范围获取随访任务" })
  @ApiQuery({ name: "startDate", description: "开始时间", required: true })
  @ApiQuery({ name: "endDate", description: "结束时间", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskNew],
  })
  async findByDateRange(
    @Query("startDate") startDate: string,
    @Query("endDate") endDate: string
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findByDateRange(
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
    type: [FollowupTaskNew],
  })
  async findByStaffId(
    @Query("staffId") staffId: string
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findByStaffId(+staffId);
  }

  @Get("by-dict")
  @ApiOperation({ summary: "按字典ID获取随访任务" })
  @ApiQuery({ name: "dictId", description: "字典ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskNew],
  })
  async findByDictId(
    @Query("dictId") dictId: string
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findByDictId(+dictId);
  }

  @Get("by-status")
  @ApiOperation({ summary: "按状态获取随访任务" })
  @ApiQuery({ name: "status", description: "状态", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskNew],
  })
  async findByStatus(
    @Query("status") status: string
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findByStatus(status);
  }

  @Get("by-customer")
  @ApiOperation({ summary: "按客户ID获取随访任务" })
  @ApiQuery({ name: "customerId", description: "客户ID", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskNew],
  })
  async findByCustomerId(
    @Query("customerId") customerId: string
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewService.findByCustomerId(+customerId);
  }

  @Get("statistics")
  @ApiOperation({ summary: "获取任务统计信息" })
  @ApiQuery({ name: "staffId", description: "员工ID", required: false })
  @ApiResponse({ status: 200, description: "获取成功" })
  async getTasksStatistics(@Query("staffId") staffId?: string) {
    return this.followupTaskNewService.getTasksStatistics(
      staffId ? +staffId : undefined
    );
  }

  @Get("dict-statistics")
  @ApiOperation({ summary: "获取任务字典统计信息" })
  @ApiResponse({ status: 200, description: "获取成功" })
  async getDictStatistics() {
    return this.followupTaskNewService.getDictStatistics();
  }

  @Get(":id")
  @ApiOperation({ summary: "获取指定ID的随访任务详情" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "获取成功", type: FollowupTaskNew })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async findOne(@Param("id") id: string): Promise<FollowupTaskNew> {
    return this.followupTaskNewService.findOne(+id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "更新指定ID的随访任务" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "更新成功", type: FollowupTaskNew })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async update(
    @Param("id") id: string,
    @Body() updateFollowupTaskNewDto: UpdateFollowupTaskNewDto
  ): Promise<FollowupTaskNew> {
    return this.followupTaskNewService.update(+id, updateFollowupTaskNewDto);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "更新指定ID的随访任务状态" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiQuery({ name: "status", description: "状态", required: true })
  @ApiResponse({ status: 200, description: "更新成功", type: FollowupTaskNew })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async updateStatus(
    @Param("id") id: string,
    @Query("status") status: string
  ): Promise<FollowupTaskNew> {
    return this.followupTaskNewService.updateStatus(+id, status);
  }

  @Delete(":id")
  @ApiOperation({ summary: "删除指定ID的随访任务" })
  @ApiParam({ name: "id", description: "任务ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "任务不存在" })
  async remove(@Param("id") id: string): Promise<void> {
    return this.followupTaskNewService.remove(+id);
  }
}
