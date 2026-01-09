import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { SummaryService } from './summary.service';
import { Summary } from './entities/summary.entity';
import { CreateSummaryDto } from './dto/create-summary.dto';

@ApiTags('summary')
@Controller('api/summary')
export class SummaryController {
  constructor(private readonly summaryService: SummaryService) { }

  @Post()
  @ApiOperation({ summary: '创建新的摘要' })
  @ApiBody({
    description: '创建摘要对象',
    type: CreateSummaryDto,
    examples: {
      'Example 1': {
        value: {
          diagnosisCode: 'DX001',
          diagnosisName: '高血压',
          summaryAdvise: '建议定期监测血压，保持良好的生活习惯',
          consultAdvise: '建议每周进行血压检查，记录数据',
        },
      },
      'Example 2': {
        value: {
          diagnosisCode: 'DX002',
          diagnosisName: '糖尿病',
          summaryAdvise: '控制饮食，规律运动，定期监测血糖',
          consultAdvise: '建议每日监测血糖，记录饮食情况',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: '摘要创建成功', type: Summary })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async create(@Body() summaryDto: CreateSummaryDto): Promise<Summary> {
    try {
      return this.summaryService.create(summaryDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: '获取所有摘要' })
  @ApiResponse({ status: 200, description: '返回摘要数组', type: [Summary] })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async findAll(): Promise<Summary[]> {
    try {
      return this.summaryService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':summaryId')
  @ApiOperation({ summary: '通过ID获取摘要' })
  @ApiParam({
    name: 'summaryId',
    description: '摘要ID',
    required: true,
    example: '123',
  })
  @ApiResponse({ status: 200, description: '返回单个摘要', type: Summary })
  @ApiResponse({ status: 404, description: '摘要未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async findOne(@Param('summaryId') summaryId: string): Promise<Summary> {
    try {
      const summary = await this.summaryService.findOne(parseInt(summaryId, 10));
      if (!summary) {
        throw new HttpException('摘要未找到', HttpStatus.NOT_FOUND);
      }
      return summary;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':summaryId')
  @ApiOperation({ summary: '通过ID更新摘要' })
  @ApiParam({
    name: 'summaryId',
    description: '摘要ID',
    required: true,
    example: '123',
  })
  @ApiBody({
    description: '更新摘要对象',
    type: CreateSummaryDto,
    examples: {
      'Example 1': {
        value: {
          diagnosisCode: 'DX001',
          diagnosisName: '高血压',
          summaryAdvise: '建议定期监测血压，保持良好的生活习惯',
          consultAdvise: '建议每周进行血压检查，记录数据',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '摘要更新成功' })
  @ApiResponse({ status: 404, description: '摘要未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async update(
    @Param('summaryId') summaryId: string,
    @Body() summary: Partial<CreateSummaryDto>,
  ): Promise<Summary> {
    try {
      return this.summaryService.update(parseInt(summaryId, 10), summary);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':summaryId')
  @ApiOperation({ summary: '通过ID删除摘要' })
  @ApiParam({
    name: 'summaryId',
    description: '摘要ID',
    required: true,
    example: '123',
  })
  @ApiResponse({ status: 200, description: '摘要删除成功' })
  @ApiResponse({ status: 404, description: '摘要未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async remove(@Param('summaryId') summaryId: string): Promise<void> {
    try {
      await this.summaryService.remove(parseInt(summaryId, 10));
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('critical/list')
  @ApiOperation({ summary: '获取重要异常列表(去重后)' })
  @ApiResponse({ status: 200, description: '返回重要异常列表' })
  async getCriticalSummaries(): Promise<any[]> {
    try {
      return this.summaryService.findCriticalSummaries();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
