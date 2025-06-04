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
import { SummaryExamService } from './summary-exam.service';
import { SummaryExam } from './entities/summary-exam.entity';

@ApiTags('summary-exam')
@Controller('api/summary-exam')
export class SummaryExamController {
  constructor(private readonly summaryExamService: SummaryExamService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new summary exam' })
  @ApiBody({
    description: 'SummaryExam object to create',
    type: SummaryExam,
    examples: {
      'Example 1': {
        value: { content: '考试摘要内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '考试摘要内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Summary exam created successfully',
    type: SummaryExam,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() summaryExam: Partial<SummaryExam>,
  ): Promise<SummaryExam> {
    try {
      return this.summaryExamService.create(summaryExam);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all summary exams' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of summary exams',
    type: [SummaryExam],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<SummaryExam[]> {
    try {
      return this.summaryExamService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':summaryId/:examId')
  @ApiOperation({ summary: 'Retrieve a summary exam by ID' })
  @ApiParam({ name: 'summaryId', description: 'Summary ID', required: true })
  @ApiParam({ name: 'examId', description: 'Exam ID', required: true })
  @ApiResponse({
    status: 200,
    description: 'Return a single summary exam',
    type: SummaryExam,
  })
  @ApiResponse({ status: 404, description: 'Summary exam not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(
    @Param('summaryId') summaryId: string,
    @Param('examId') examId: string,
  ): Promise<SummaryExam> {
    try {
      const summaryExam = await this.summaryExamService.findOne(
        parseInt(summaryId, 10),
        parseInt(examId, 10),
      );
      if (!summaryExam) {
        throw new HttpException('Summary exam not found', HttpStatus.NOT_FOUND);
      }
      return summaryExam;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':summaryId/:examId')
  @ApiOperation({ summary: 'Update a summary exam by ID' })
  @ApiParam({ name: 'summaryId', description: 'Summary ID', required: true })
  @ApiParam({ name: 'examId', description: 'Exam ID', required: true })
  @ApiBody({
    description: 'SummaryExam object to update',
    type: SummaryExam,
    examples: {
      'Example 1': {
        value: { content: '考试摘要内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '考试摘要内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Summary exam updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('summaryId') summaryId: string,
    @Param('examId') examId: string,
    @Body() summaryExam: Partial<SummaryExam>,
  ): Promise<SummaryExam> {
    try {
      return this.summaryExamService.update(parseInt(summaryId, 10), parseInt(examId, 10), summaryExam);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':summaryId/:examId')
  @ApiOperation({ summary: 'Delete a summary exam by ID' })
  @ApiParam({ name: 'summaryId', description: 'Summary ID', required: true })
  @ApiParam({ name: 'examId', description: 'Exam ID', required: true })
  @ApiResponse({
    status: 200,
    description: 'Summary exam deleted successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(
    @Param('summaryId') summaryId: string,
    @Param('examId') examId: string,
  ): Promise<void> {
    try {
      await this.summaryExamService.remove(parseInt(summaryId, 10), parseInt(examId, 10));
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
