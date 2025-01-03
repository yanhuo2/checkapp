import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CheckinGoalService } from './checkin-goal.service';
import { CheckinGoal } from './entities/checkin-goal.entity';

@ApiTags('checkin-goal')
@Controller('api/checkin-goal')
export class CheckinGoalController {
  constructor(private readonly checkinGoalService: CheckinGoalService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new check-in goal' })
  @ApiBody({
    description: 'CheckinGoal object to create',
    type: CheckinGoal,
    examples: {
      'Example 1': {
        value: { goalName: '目标1', goalDescription: '描述1', targetDate: new Date() },
      },
      'Example 2': {
        value: { goalName: '目标2', goalDescription: '描述2', targetDate: new Date() },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Check-in goal created successfully', type: CheckinGoal })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    try {
      return this.checkinGoalService.create(checkinGoal);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in goals' })
  @ApiResponse({ status: 200, description: 'Return an array of check-in goals', type: [CheckinGoal] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<CheckinGoal[]> {
    try {
      return this.checkinGoalService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a check-in goal by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in goal to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single check-in goal', type: CheckinGoal })
  @ApiResponse({ status: 404, description: 'Check-in goal not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinGoal> {
    try {
      const checkinGoal = await this.checkinGoalService.findOne(+id);
      if (!checkinGoal) {
        throw new HttpException('Check-in goal not found', HttpStatus.NOT_FOUND);
      }
      return checkinGoal;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in goal by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in goal to update', required: true, example: 1 })
  @ApiBody({
    description: 'CheckinGoal object to update',
    type: CheckinGoal,
    examples: {
      'Example 1': {
        value: { goalName: '目标1', goalDescription: '描述1', targetDate: new Date() },
      },
      'Example 2': {
        value: { goalName: '目标2', goalDescription: '描述2', targetDate: new Date() },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Check-in goal updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() checkinGoal: Partial<CheckinGoal>): Promise<CheckinGoal> {
    try {
      return this.checkinGoalService.update(+id, checkinGoal);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in goal by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in goal to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Check-in goal deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinGoalService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
