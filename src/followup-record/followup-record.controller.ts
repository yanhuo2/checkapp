import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { FollowupRecordService } from './followup-record.service';
import { CreateFollowupRecordDto } from './dto/create-followup-record.dto';
import { UpdateFollowupRecordDto } from './dto/update-followup-record.dto';
import { FollowupRecord } from './entities/followup-record.entity';
import { RecordingResponseDto } from './dto/recording-response.dto';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('随访记录管理')
@Controller('api/followup-record')
@UseGuards(AuthGuard)
export class FollowupRecordController {
  constructor(private readonly followupRecordService: FollowupRecordService) {}

  @Post()
  @ApiOperation({ summary: '创建随访记录' })
  @ApiResponse({
    status: 201,
    description: '随访记录创建成功',
    type: FollowupRecord,
  })
  @ApiResponse({ status: 400, description: '参数错误' })
  async create(
    @Body() createFollowupRecordDto: CreateFollowupRecordDto,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord;
  }> {
    try {
      const record = await this.followupRecordService.create(createFollowupRecordDto);
      return {
        code: 200,
        message: '随访记录创建成功',
        data: record,
      };
    } catch (error) {
      console.error('创建随访记录失败:', error);
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: '获取随访记录列表' })
  @ApiQuery({ name: 'customerId', required: false, description: '客户ID' })
  @ApiQuery({ name: 'taskId', required: false, description: '任务ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    type: [FollowupRecord],
  })
  async findAll(
    @Query('customerId') customerId?: number,
    @Query('taskId') taskId?: number,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord[];
  }> {
    let records: FollowupRecord[];

    if (customerId) {
      records = await this.followupRecordService.findByCustomerId(+customerId);
    } else if (taskId) {
      records = await this.followupRecordService.findByTaskId(+taskId);
    } else {
      records = await this.followupRecordService.findAll();
    }

    return {
      code: 200,
      message: '获取随访记录列表成功',
      data: records,
    };
  }

  @Get('customer/:customerId')
  @ApiOperation({ summary: '根据客户ID获取随访记录' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    type: [FollowupRecord],
  })
  async findByCustomerId(
    @Param('customerId') customerId: string,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord[];
  }> {
    const records = await this.followupRecordService.findByCustomerId(+customerId);
    return {
      code: 200,
      message: '获取客户随访记录成功',
      data: records,
    };
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: '根据任务ID获取随访记录' })
  @ApiParam({ name: 'taskId', description: '任务ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    type: [FollowupRecord],
  })
  async findByTaskId(
    @Param('taskId') taskId: string,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord[];
  }> {
    const records = await this.followupRecordService.findByTaskId(+taskId);
    return {
      code: 200,
      message: '获取任务随访记录成功',
      data: records,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取单个随访记录' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    type: FollowupRecord,
  })
  async findOne(
    @Param('id') id: string,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord;
  }> {
    const record = await this.followupRecordService.findOne(+id);
    return {
      code: 200,
      message: '获取随访记录成功',
      data: record,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新随访记录' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: FollowupRecord,
  })
  @ApiResponse({ status: 400, description: '参数错误' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async update(
    @Param('id') id: string,
    @Body() updateFollowupRecordDto: UpdateFollowupRecordDto,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord;
  }> {
    try {
      const record = await this.followupRecordService.update(+id, updateFollowupRecordDto);
      return {
        code: 200,
        message: '随访记录更新成功',
        data: record,
      };
    } catch (error) {
      console.error('更新随访记录失败:', error);
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除随访记录' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '删除成功',
  })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async remove(
    @Param('id') id: string,
  ): Promise<{
    code: number;
    message: string;
  }> {
    try {
      await this.followupRecordService.remove(+id);
      return {
        code: 200,
        message: '随访记录删除成功',
      };
    } catch (error) {
      console.error('删除随访记录失败:', error);
      throw error;
    }
  }

  @Get('statistics/customer/:customerId')
  @ApiOperation({ summary: '获取客户随访统计信息' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number' },
        message: { type: 'string' },
        data: {
          type: 'object',
          properties: {
            totalCallCount: { type: 'number', description: '总通话次数' },
            totalDurationMinutes: { type: 'number', description: '总随访时长（分钟）' },
            successRate: { type: 'number', description: '接通成功率（百分比）' },
          },
        },
      },
    },
  })
  async getStatisticsByCustomerId(
    @Param('customerId') customerId: string,
  ): Promise<{
    code: number;
    message: string;
    data: {
      totalCallCount: number;
      totalDurationMinutes: number;
      successRate: number;
    };
  }> {
    try {
      const statistics = await this.followupRecordService.getStatisticsByCustomerId(+customerId);
      return {
        code: 200,
        message: '获取客户随访统计信息成功',
        data: statistics,
      };
    } catch (error) {
      console.error('获取客户随访统计信息失败:', error);
      throw error;
    }
  }

  @Get('contact-summary/:customerId')
  @ApiOperation({ summary: '获取客户联系摘要信息' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '获取成功' },
        data: {
          type: 'object',
          properties: {
            lastContactTime: { type: 'string', format: 'date-time', nullable: true },
            averageCooperation: { type: 'number' },
            totalRecords: { type: 'number' },
          },
        },
      },
    },
  })
  async getContactSummaryByCustomerId(
    @Param('customerId') customerId: string,
  ): Promise<{
    code: number;
    message: string;
    data: {
      lastContactTime: Date | null;
      averageCooperation: number;
      totalRecords: number;
    };
  }> {
    try {
      const data = await this.followupRecordService.getContactSummaryByCustomerId(+customerId);
      return {
        code: 200,
        message: '获取客户联系摘要信息成功',
        data,
      };
    } catch (error) {
      console.error('获取客户联系摘要信息失败:', error);
      throw error;
    }
  }

  @Get(':id/recording')
  @ApiOperation({ summary: '获取随访记录录音信息' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '获取录音信息成功',
    type: RecordingResponseDto,
  })
  @ApiResponse({ status: 404, description: '随访记录不存在或无录音' })
  async getRecording(
    @Param('id') id: string,
  ): Promise<{
    code: number;
    message: string;
    data: RecordingResponseDto | null;
  }> {
    try {
      const recordId = parseInt(id);
      const recording = await this.followupRecordService.getRecordingByFollowupRecordId(recordId);
      
      return {
        code: 200,
        message: recording ? '获取录音信息成功' : '该随访记录无录音',
        data: recording,
      };
    } catch (error) {
      console.error('获取录音信息失败:', error);
      throw error;
    }
  }

  @Get(':id/has-recording')
  @ApiOperation({ summary: '检查随访记录是否有录音' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '检查录音状态成功',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number' },
        message: { type: 'string' },
        data: { type: 'boolean' },
      },
    },
  })
  async hasRecording(
    @Param('id') id: string,
  ): Promise<{
    code: number;
    message: string;
    data: boolean;
  }> {
    try {
      const recordId = parseInt(id);
      const hasRecording = await this.followupRecordService.hasRecording(recordId);
      
      return {
        code: 200,
        message: '检查录音状态成功',
        data: hasRecording,
      };
    } catch (error) {
      console.error('检查录音状态失败:', error);
      throw error;
    }
  }
}
