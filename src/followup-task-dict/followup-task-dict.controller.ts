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
  Req,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { FollowupTaskDictService } from "./followup-task-dict.service";
import { CreateFollowupTaskDictDto } from "./dto/create-followup-task-dict.dto";
import { UpdateFollowupTaskDictDto } from "./dto/update-followup-task-dict.dto";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";
import { AuthGuard } from "../auth/auth.guard";
import { FollowupTaskDictGuard } from "./guards/followup-task-dict.guard";

@ApiTags("随访任务字典管理")
@Controller("api/followup-task-dict")
@UseGuards(AuthGuard, FollowupTaskDictGuard)
@ApiBearerAuth()
export class FollowupTaskDictController {
  constructor(
    private readonly followupTaskDictService: FollowupTaskDictService
  ) {}

  @Post()
  @ApiOperation({ summary: "创建新的随访任务类型" })
  @ApiResponse({ status: 201, description: "创建成功", type: FollowupTaskDict })
  async create(
    @Body() createFollowupTaskDictDto: CreateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    return this.followupTaskDictService.create(createFollowupTaskDictDto);
  }

  @Get()
  @ApiOperation({ summary: "获取所有随访任务类型" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskDict],
  })
  async findAll(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictService.findAll();
  }

  @Get("categories")
  @ApiOperation({ summary: "获取所有任务类别分组" })
  @ApiResponse({ status: 200, description: "获取成功" })
  async findAllCategories() {
    return this.followupTaskDictService.findAllCategories();
  }

  @Get("by-category")
  @ApiOperation({ summary: "按类别获取任务类型" })
  @ApiQuery({ name: "category", description: "任务类别", required: true })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskDict],
  })
  async findByCategory(
    @Query("category") category: string
  ): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictService.findByCategory(category);
  }

  @Get(":id")
  @ApiOperation({ summary: "获取指定ID的任务类型详情" })
  @ApiParam({ name: "id", description: "任务类型ID" })
  @ApiResponse({ status: 200, description: "获取成功", type: FollowupTaskDict })
  @ApiResponse({ status: 404, description: "任务类型不存在" })
  async findOne(@Param("id") id: string): Promise<FollowupTaskDict> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid ID: ${id}`);
    }
    return this.followupTaskDictService.findOne(numericId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "更新指定ID的任务类型" })
  @ApiParam({ name: "id", description: "任务类型ID" })
  @ApiResponse({ status: 200, description: "更新成功", type: FollowupTaskDict })
  @ApiResponse({ status: 404, description: "任务类型不存在" })
  async update(
    @Param("id") id: string,
    @Body() updateFollowupTaskDictDto: UpdateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid ID: ${id}`);
    }
    return this.followupTaskDictService.update(numericId, updateFollowupTaskDictDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "删除指定ID的任务类型" })
  @ApiParam({ name: "id", description: "任务类型ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "任务类型不存在" })
  async remove(@Param("id") id: string): Promise<void> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid ID: ${id}`);
    }
    return this.followupTaskDictService.remove(numericId);
  }

  @Get("all/including-disabled")
  @ApiOperation({ summary: "获取所有任务类型（包括禁用的）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskDict],
  })
  async findAllIncludingDisabled(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictService.findAllIncludingDisabled();
  }

  @Post("batch-update")
  @ApiOperation({ summary: "批量更新任务类型" })
  @ApiResponse({ status: 200, description: "批量更新成功" })
  async batchUpdate(
    @Body() updateData: { ids: number[]; updates: Partial<UpdateFollowupTaskDictDto> }
  ): Promise<void> {
    return this.followupTaskDictService.batchUpdate(updateData.ids, updateData.updates);
  }

  @Post("validate-code")
  @ApiOperation({ summary: "验证任务编码是否唯一" })
  @ApiResponse({ status: 200, description: "验证结果" })
  async validateCode(
    @Body() data: { code: string; excludeId?: number }
  ): Promise<{ isValid: boolean; message: string }> {
    return this.followupTaskDictService.validateCode(data.code, data.excludeId);
  }

  @Get("available-icons")
  @ApiOperation({ summary: "获取可用的Font Awesome图标列表" })
  @ApiResponse({ status: 200, description: "获取成功" })
  async getAvailableIcons(): Promise<{ category: string; icons: string[] }[]> {
    return this.followupTaskDictService.getAvailableIcons();
  }

  @Get("debug-session")
  @ApiOperation({ summary: "调试会话数据" })
  async debugSession(@Req() req): Promise<any> {
    return {
      session: req.session,
      userId: req.session?.userId,
      positionId: req.session?.positionId,
      userName: req.session?.userName,
      userRole: req.session?.userRole,
    };
  }

  @Delete(":id/soft")
  @ApiOperation({ summary: "软删除任务字典" })
  @ApiParam({ name: "id", description: "任务字典ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  async softDelete(@Param("id") id: string): Promise<{ message: string }> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid ID: ${id}`);
    }
    await this.followupTaskDictService.softDelete(numericId);
    return { message: "删除成功" };
  }

  @Patch(":id/restore")
  @ApiOperation({ summary: "恢复已删除的任务字典" })
  @ApiParam({ name: "id", description: "任务字典ID" })
  @ApiResponse({ status: 200, description: "恢复成功", type: FollowupTaskDict })
  async restore(@Param("id") id: string): Promise<FollowupTaskDict> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid ID: ${id}`);
    }
    return this.followupTaskDictService.restore(numericId);
  }

  @Get("all-with-deleted")
  @ApiOperation({ summary: "获取所有任务字典（包括已删除的）" })
  @ApiResponse({
    status: 200,
    description: "获取成功",
    type: [FollowupTaskDict],
  })
  async findAllWithDeleted(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictService.findAllWithDeleted();
  }
}
