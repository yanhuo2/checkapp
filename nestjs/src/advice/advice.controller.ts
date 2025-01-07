import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';

@ApiTags('advice')
@Controller('api/advice')
export class AdviceController {
  constructor(private readonly adviceService: AdviceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new advice' })
  @ApiBody({
    description: 'Advice object to create',
    type: Advice,
    examples: {
      'Example 1': {
        value: { content: '建议内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '建议内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Advice created successfully', type: Advice })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() advice: Partial<Advice>): Promise<Advice> {
    try {
      return this.adviceService.create(advice);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all advices' })
  @ApiResponse({ status: 200, description: 'Return an array of advices', type: [Advice] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Advice[]> {
    try {
      return this.adviceService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve an advice by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single advice', type: Advice })
  @ApiResponse({ status: 404, description: 'Advice not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Advice> {
    try {
      const advice = await this.adviceService.findOne(+id);
      if (!advice) {
        throw new HttpException('Advice not found', HttpStatus.NOT_FOUND);
      }
      return advice;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('byOrderID/:orderID')
  @ApiOperation({ summary: 'Retrieve advices by Order ID' })
  @ApiParam({ name: 'orderID', description: 'Order ID to retrieve advices for', required: true, example: 'c32da2689a4c' })
  @ApiResponse({ status: 200, description: 'Return an array of advices', type: [Advice] })
  @ApiResponse({ status: 404, description: 'No advices found for this order' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByOrderID(@Param('orderID') orderID: string): Promise<any[]> {
    try {
      const advices = await this.adviceService.getByOrderID(orderID);
      if (!advices || advices.length === 0) {
        throw new HttpException('No advices found for this order', HttpStatus.NOT_FOUND);
      }
      return advices;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an advice by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice to update', required: true, example: 1 })
  @ApiBody({
    description: 'Advice object to update',
    type: Advice,
    examples: {
      'Example 1': {
        value: { content: '建议内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '建议内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Advice updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() advice: Partial<Advice>): Promise<Advice> {
    try {
      return this.adviceService.update(+id, advice);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an advice by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Advice deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.adviceService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
