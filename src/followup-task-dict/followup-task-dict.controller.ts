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
import { FollowupTaskDictService } from "./followup-task-dict.service";
import { CreateFollowupTaskDictDto } from "./dto/create-followup-task-dict.dto";
import { UpdateFollowupTaskDictDto } from "./dto/update-followup-task-dict.dto";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";
import { AuthGuard } from "../auth/auth.guard";

@ApiTags("随访任务字典管理")
@Controller("followup-task-dict")
// @UseGuards(AuthGuard) // 暂时移除认证以便测试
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
    return this.followupTaskDictService.findOne(+id);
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
    return this.followupTaskDictService.update(+id, updateFollowupTaskDictDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "删除指定ID的任务类型" })
  @ApiParam({ name: "id", description: "任务类型ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "任务类型不存在" })
  async remove(@Param("id") id: string): Promise<void> {
    return this.followupTaskDictService.remove(+id);
  }
}
