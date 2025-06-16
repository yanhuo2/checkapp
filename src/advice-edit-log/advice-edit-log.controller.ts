import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AdviceEditLogService } from './advice-edit-log.service';
import { AdviceEditLog } from './entities/advice-edit-log.entity';
import { CreateAdviceEditLogDto } from './dto/create-advice-edit-log.dto';
import { UpdateAdviceEditLogDto } from './dto/update-advice-edit-log.dto';

@ApiTags('advice-edit-log')
@Controller('advice-edit-log')
export class AdviceEditLogController {
  constructor(private readonly adviceEditLogService: AdviceEditLogService) {}

  @Post()
  @ApiOperation({ summary: '创建建议编辑日志' })
  @ApiBody({ type: CreateAdviceEditLogDto })
  @ApiResponse({
    status: 201,
    description: '建议编辑日志创建成功',
    type: AdviceEditLog,
  })
  @ApiResponse({ status: 404, description: '建议或建议类型未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  create(@Body() createAdviceEditLogDto: CreateAdviceEditLogDto) {
    return this.adviceEditLogService.create(createAdviceEditLogDto);
  }

  @Get()
  @ApiOperation({ summary: '获取所有建议编辑日志' })
  @ApiResponse({
    status: 200,
    description: '返回建议编辑日志数组',
    type: [AdviceEditLog],
  })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  findAll() {
    return this.adviceEditLogService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取建议编辑日志' })
  @ApiParam({
    name: 'id',
    description: '建议编辑日志ID',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: '返回单个建议编辑日志',
    type: AdviceEditLog,
  })
  @ApiResponse({ status: 404, description: '建议编辑日志未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async findOne(@Param('id') id: string) {
    const adviceEditLog = await this.adviceEditLogService.findOne(+id);
    if (!adviceEditLog) {
      throw new NotFoundException(`建议编辑日志ID ${id} 未找到`);
    }
    return adviceEditLog;
  }

  @Put(':id')
  @ApiOperation({ summary: '更新建议编辑日志' })
  @ApiParam({
    name: 'id',
    description: '建议编辑日志ID',
    required: true,
    example: 1,
  })
  @ApiBody({ type: UpdateAdviceEditLogDto })
  @ApiResponse({
    status: 200,
    description: '建议编辑日志更新成功',
    type: AdviceEditLog,
  })
  @ApiResponse({ status: 404, description: '建议编辑日志未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async update(
    @Param('id') id: string,
    @Body() updateAdviceEditLogDto: UpdateAdviceEditLogDto,
  ) {
    const adviceEditLog = await this.adviceEditLogService.update(
      +id,
      updateAdviceEditLogDto,
    );
    if (!adviceEditLog) {
      throw new NotFoundException(`建议编辑日志ID ${id} 未找到`);
    }
    return adviceEditLog;
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除建议编辑日志' })
  @ApiParam({
    name: 'id',
    description: '建议编辑日志ID',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: '建议编辑日志删除成功',
    type: AdviceEditLog,
  })
  @ApiResponse({ status: 404, description: '建议编辑日志未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async remove(@Param('id') id: string) {
    const adviceEditLog = await this.adviceEditLogService.remove(+id);
    if (!adviceEditLog) {
      throw new NotFoundException(`建议编辑日志ID ${id} 未找到`);
    }
    return adviceEditLog;
  }
}
