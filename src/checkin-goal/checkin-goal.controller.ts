import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  HttpException,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CheckinGoalService } from './checkin-goal.service';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CreateCheckinGoalDto } from './dto/create-checkin-goal.dto';

@ApiTags('checkin-goal')
@Controller('api/checkin-goal')
export class CheckinGoalController {
  constructor(private readonly checkinGoalService: CheckinGoalService) {
    console.log('CheckinGoalController initialized');
  }

  @Post()
  @ApiOperation({ summary: 'Create a new check-in goal' })
  @ApiBody({
    description: 'CheckinGoal object to create',
    type: CreateCheckinGoalDto,
    examples: {
      'Example 1': {
        value: {
          phone: '15118816703',
          checkinTypeId: 1,
          quantity: 324,
          unitId: 1,
          intervalId: 1,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Check-in goal created successfully',
    type: CheckinGoal,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() checkinGoal: CreateCheckinGoalDto,
  ): Promise<CheckinGoal> {
    try {
      return this.checkinGoalService.create(checkinGoal);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('by-customer')
  @ApiOperation({ summary: 'Retrieve check-in goals by customer ID' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of check-in goals',
    type: [CheckinGoal],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByCustomer(
    @Query('customerId') customerId: string,
  ): Promise<CheckinGoal[]> {
    try {
      if (!customerId) {
        throw new HttpException('Customer ID is required', HttpStatus.BAD_REQUEST);
      }
      return this.checkinGoalService.findByCustomer(+customerId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in goals' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of check-in goals',
    type: [CheckinGoal],
  })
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
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in goal to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single check-in goal',
    type: CheckinGoal,
  })
  @ApiResponse({ status: 404, description: 'Check-in goal not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinGoal> {
    try {
      console.log('Get :id', id);
      const checkinGoal = await this.checkinGoalService.findOne(+id);
      if (!checkinGoal) {
        throw new HttpException(
          'Check-in goal not found',
          HttpStatus.NOT_FOUND,
        );
      }
      return checkinGoal;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in goal by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in goal to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'CheckinGoal object to update',
    type: CreateCheckinGoalDto,
    examples: {
      'Example 1': {
        value: {
          phone: '15118816703',
          checkinTypeId: 1,
          quantity: 324,
          unitId: 1,
          intervalId: 1,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in goal updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() checkinGoal: CreateCheckinGoalDto,
  ): Promise<CheckinGoal> {
    try {
      return this.checkinGoalService.update(+id, checkinGoal);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in goal by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in goal to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in goal deleted successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinGoalService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
