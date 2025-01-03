import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecord } from './entities/checkin-record.entity';

@ApiTags('checkin-record')
@Controller('api/checkin-record')
export class CheckinRecordController {
  constructor(private readonly checkinRecordService: CheckinRecordService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new check-in record' })
  @ApiBody({
    description: 'CheckinRecord object to create',
    type: CheckinRecord,
    examples: {
      'Example 1': {
        value: { userId: 1, checkinTime: new Date(), checkinType: '类型1' },
      },
      'Example 2': {
        value: { userId: 2, checkinTime: new Date(), checkinType: '类型2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Check-in record created successfully', type: CheckinRecord })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    try {
      return this.checkinRecordService.create(checkinRecord);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in records' })
  @ApiResponse({ status: 200, description: 'Return an array of check-in records', type: [CheckinRecord] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<CheckinRecord[]> {
    try {
      return this.checkinRecordService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a check-in record by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in record to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single check-in record', type: CheckinRecord })
  @ApiResponse({ status: 404, description: 'Check-in record not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinRecord> {
    try {
      const checkinRecord = await this.checkinRecordService.findOne(+id);
      if (!checkinRecord) {
        throw new HttpException('Check-in record not found', HttpStatus.NOT_FOUND);
      }
      return checkinRecord;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in record by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in record to update', required: true, example: 1 })
  @ApiBody({
    description: 'CheckinRecord object to update',
    type: CheckinRecord,
    examples: {
      'Example 1': {
        value: { userId: 1, checkinTime: new Date(), checkinType: '类型1' },
      },
      'Example 2': {
        value: { userId: 2, checkinTime: new Date(), checkinType: '类型2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Check-in record updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    try {
      return this.checkinRecordService.update(+id, checkinRecord);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in record by ID' })
  @ApiParam({ name: 'id', description: 'ID of the check-in record to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Check-in record deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinRecordService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
