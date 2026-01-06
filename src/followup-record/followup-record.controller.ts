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
  UseInterceptors,
  UploadedFiles,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FollowupRecordService } from './followup-record.service';
import { CreateFollowupRecordDto } from './dto/create-followup-record.dto';
import { UpdateFollowupRecordDto } from './dto/update-followup-record.dto';
import { UploadFilesDto } from './dto/upload-files.dto';
import { FollowupRecord } from './entities/followup-record.entity';
import { FollowupRecordFile } from './entities/followup-record-file.entity';
import { RecordingResponseDto } from './dto/recording-response.dto';
import { AuthGuard } from '../auth/auth.guard';
import { FollowupQuickOptionService } from '../followup-quick-option/followup-quick-option.service';

@ApiTags('随访记录管理')
@Controller('api/followup-record')
@UseGuards(AuthGuard)
export class FollowupRecordController {
  constructor(
    private readonly followupRecordService: FollowupRecordService,
    private readonly quickOptionService: FollowupQuickOptionService,
  ) {}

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

  @Get('quick-content-options')
  @ApiOperation({ summary: '获取随访记录快捷内容选项（二级联动）' })
  @ApiResponse({
    status: 200,
    description: '获取快捷内容选项成功',
  })
  async getQuickContentOptions(): Promise<{
    code: number;
    message: string;
    data: any;
  }> {
    const data = await this.quickOptionService.getQuickOptionsForFrontend();
    return {
      code: 200,
      message: '获取快捷内容选项成功',
      data,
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
  @ApiResponse({ status: 403, description: '权限不足' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async update(
    @Param('id') id: string,
    @Body() updateFollowupRecordDto: UpdateFollowupRecordDto,
    @Req() req: any,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecord;
  }> {
    try {
      // 获取当前用户信息
      const currentUserId = req.session?.userId;
      const positionId = req.session?.positionId;
      const userRole = req.session?.userRole;
      
      // 管理员不受限制
      const isAdmin = positionId === 1 || currentUserId === 1 || userRole?.includes('管理员');
      
      if (!isAdmin) {
        // 获取记录信息
        const record = await this.followupRecordService.findOne(+id);
        
        // 检查是否是执行人本人
        if (record.staffId !== currentUserId) {
          throw new ForbiddenException('只能编辑自己创建的随访记录');
        }
        
        // 检查是否超过24小时
        const createdTime = new Date(record.createTime);
        const now = new Date();
        const hoursDiff = (now.getTime() - createdTime.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
          throw new ForbiddenException('随访记录创建超过24小时后不可编辑');
        }
      }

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
  @ApiResponse({ status: 403, description: '权限不足' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async remove(
    @Param('id') id: string,
    @Req() req: any,
  ): Promise<{
    code: number;
    message: string;
  }> {
    try {
      // 获取当前用户信息
      const currentUserId = req.session?.userId;
      const positionId = req.session?.positionId;
      const userRole = req.session?.userRole;
      
      // 管理员不受限制
      const isAdmin = positionId === 1 || currentUserId === 1 || userRole?.includes('管理员');
      
      if (!isAdmin) {
        // 获取记录信息
        const record = await this.followupRecordService.findOne(+id);
        
        // 检查是否是执行人本人
        if (record.staffId !== currentUserId) {
          throw new ForbiddenException('只能删除自己创建的随访记录');
        }
        
        // 检查是否超过24小时
        const createdTime = new Date(record.createTime);
        const now = new Date();
        const hoursDiff = (now.getTime() - createdTime.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
          throw new ForbiddenException('随访记录创建超过24小时后不可删除');
        }
      }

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

  @Post(':id/upload-files')
  @ApiOperation({ summary: '上传随访记录文件' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: '文件上传成功',
    type: [FollowupRecordFile],
  })
  @UseInterceptors(FilesInterceptor('files', 10, {
    fileFilter: (req, file, callback) => {
      // 修复中文文件名乱码：将latin1编码转换为utf8
      file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
      
      // 只允许图片文件
      if (file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
        callback(null, true);
      } else {
        callback(new Error('只支持图片文件格式'), false);
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB限制
    },
  }))
  async uploadFiles(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecordFile[];
  }> {
    try {
      const recordId = parseInt(id);
      
      if (!files || files.length === 0) {
        throw new Error('请选择要上传的文件');
      }

      const uploadedFiles = await this.followupRecordService.uploadFiles(recordId, files);
      
      return {
        code: 200,
        message: `成功上传 ${uploadedFiles.length} 个文件`,
        data: uploadedFiles,
      };
    } catch (error) {
      console.error('文件上传失败:', error);
      throw error;
    }
  }

  @Get(':id/files')
  @ApiOperation({ summary: '获取随访记录的文件列表' })
  @ApiParam({ name: 'id', description: '随访记录ID' })
  @ApiResponse({
    status: 200,
    description: '获取文件列表成功',
    type: [FollowupRecordFile],
  })
  async getRecordFiles(
    @Param('id') id: string,
  ): Promise<{
    code: number;
    message: string;
    data: FollowupRecordFile[];
  }> {
    try {
      const recordId = parseInt(id);
      const files = await this.followupRecordService.getRecordFiles(recordId);
      
      return {
        code: 200,
        message: '获取文件列表成功',
        data: files,
      };
    } catch (error) {
      console.error('获取文件列表失败:', error);
      throw error;
    }
  }

  @Delete('file/:fileId')
  @ApiOperation({ summary: '删除随访记录文件' })
  @ApiParam({ name: 'fileId', description: '文件ID' })
  @ApiResponse({
    status: 200,
    description: '文件删除成功',
  })
  async deleteFile(
    @Param('fileId') fileId: string,
  ): Promise<{
    code: number;
    message: string;
  }> {
    try {
      const id = parseInt(fileId);
      await this.followupRecordService.deleteFile(id);
      
      return {
        code: 200,
        message: '文件删除成功',
      };
    } catch (error) {
      console.error('文件删除失败:', error);
      throw error;
    }
  }
}
