import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { SummaryService } from './summary.service';
import { Summary } from './entities/summary.entity';
import { CreateSummaryDto } from './dto/create-summary.dto';

@ApiTags('summary')
@Controller('api/summary')
export class SummaryController {
  constructor(private readonly summaryService: SummaryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new summary' })
  @ApiBody({
    description: 'Summary object to create',
    type: CreateSummaryDto,
    examples: {
      'Example 1': {
        value: { content: '摘要内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '摘要内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Summary created successfully', type: Summary })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() summaryDto: CreateSummaryDto): Promise<Summary> {
    try {
      return this.summaryService.create(summaryDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all summaries' })
  @ApiResponse({ status: 200, description: 'Return an array of summaries', type: [Summary] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Summary[]> {
    try {
      return this.summaryService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a summary by ID' })
  @ApiParam({ name: 'id', description: 'ID of the summary to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single summary', type: Summary })
  @ApiResponse({ status: 404, description: 'Summary not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Summary> {
    try {
      const summary = await this.summaryService.findOne(+id);
      if (!summary) {
        throw new HttpException('Summary not found', HttpStatus.NOT_FOUND);
      }
      return summary;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a summary by ID' })
  @ApiParam({ name: 'id', description: 'ID of the summary to update', required: true, example: 1 })
  @ApiBody({
    description: 'Summary object to update',
    type: Summary,
    examples: {
      'Example 1': {
        value: { content: '摘要内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '摘要内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Summary updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() summary: Partial<Summary>): Promise<Summary> {
    try {
      return this.summaryService.update(+id, summary);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a summary by ID' })
  @ApiParam({ name: 'id', description: 'ID of the summary to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Summary deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.summaryService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
