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
import { CheckinIntervalService } from './checkin-interval.service';
import { CheckinInterval } from './entities/checkin-interval.entity';

@ApiTags('checkin-interval')
@Controller('api/checkin-interval')
export class CheckinIntervalController {
  constructor(
    private readonly checkinIntervalService: CheckinIntervalService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new check-in interval' })
  @ApiBody({
    description: 'CheckinInterval object to create',
    type: CheckinInterval,
    examples: {
      'Example 1': {
        value: { name: '每天' },
      },
      'Example 2': {
        value: { name: '每周' },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Check-in interval created successfully',
    type: CheckinInterval,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() checkinInterval: Partial<CheckinInterval>,
  ): Promise<CheckinInterval> {
    try {
      return this.checkinIntervalService.create(checkinInterval);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in intervals' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of check-in intervals',
    type: [CheckinInterval],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<CheckinInterval[]> {
    try {
      return await this.checkinIntervalService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a check-in interval by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in interval to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single check-in interval',
    type: CheckinInterval,
  })
  @ApiResponse({ status: 404, description: 'Check-in interval not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinInterval> {
    try {
      const checkinInterval = await this.checkinIntervalService.findOne(+id);
      if (!checkinInterval) {
        throw new HttpException(
          'Check-in interval not found',
          HttpStatus.NOT_FOUND,
        );
      }
      return checkinInterval;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in interval by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in interval to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'CheckinInterval object to update',
    type: CheckinInterval,
    examples: {
      'Example 1': {
        value: {
          intervalName: '间隔1',
          intervalDescription: '描述1',
          duration: 30,
        },
      },
      'Example 2': {
        value: {
          intervalName: '间隔2',
          intervalDescription: '描述2',
          duration: 60,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in interval updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() checkinInterval: Partial<CheckinInterval>,
  ): Promise<CheckinInterval> {
    try {
      return this.checkinIntervalService.update(+id, checkinInterval);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in interval by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in interval to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in interval deleted successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinIntervalService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
