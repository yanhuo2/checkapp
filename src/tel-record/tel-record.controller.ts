import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from "@nestjs/common";
import { TelRecordService } from "./tel-record.service";
import { CreateTelRecordDto } from "./dto/create-tel-record.dto";
import { UpdateTelRecordDto } from "./dto/update-tel-record.dto";
import { QueryTelRecordDto } from "./dto/query-tel-record.dto";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { TelRecordVo } from "./vo/tel-record.vo";

@ApiTags("通话记录")
@Controller("tel-record")
export class TelRecordController {
  constructor(private readonly telRecordService: TelRecordService) {}

  @Post()
  @ApiOperation({ summary: "创建通话记录" })
  @ApiResponse({ status: 201, type: TelRecordVo })
  create(@Body() createTelRecordDto: CreateTelRecordDto) {
    return this.telRecordService.create(createTelRecordDto);
  }

  @Get()
  @ApiOperation({ summary: "查询通话记录列表" })
  @ApiResponse({ status: 200, type: TelRecordVo, isArray: true })
  findAll(@Query() query: QueryTelRecordDto) {
    return this.telRecordService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "获取单个通话记录" })
  @ApiResponse({ status: 200, type: TelRecordVo })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.telRecordService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "更新通话记录" })
  @ApiResponse({ status: 200, type: TelRecordVo })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateTelRecordDto: UpdateTelRecordDto
  ) {
    return this.telRecordService.update(id, updateTelRecordDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "删除通话记录" })
  @ApiResponse({ status: 200 })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.telRecordService.remove(id);
  }

  @Post("batch/session-ids")
  @ApiOperation({ summary: "批量通过会话ID查询通话记录" })
  @ApiResponse({ status: 200, type: TelRecordVo, isArray: true })
  findBySessionIds(@Body() body: { sessionIds: string[] }) {
    return this.telRecordService.findBySessionIds(body.sessionIds);
  }
}
