import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecord } from './entities/checkin-record.entity';

@ApiTags('checkin-record')
@Controller('api/checkin-records')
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

  @Get('phone/:phone')
  @ApiOperation({ summary: 'Retrieve check-in records by phone number' })
  @ApiParam({ name: 'phone', description: 'Phone number to search for', required: true, example: '13879339363' })
  @ApiResponse({ status: 200, description: 'Return matching check-in records', type: [CheckinRecord] })
  @ApiResponse({ status: 404, description: 'No records found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByPhone(@Param('phone') phone: string): Promise<{ [key: string]: CheckinRecord[] }> {
    console.log("checkin_record.controller ")
    try {
      const records = await this.checkinRecordService.findByPhone(phone);
      // console.log("checkin_record.controller")
      // console.log(records)
      
      if (!records || records.length === 0) {
        throw new HttpException('No records found', HttpStatus.NOT_FOUND);
      }
      // 按 Checkin_Type_ID 进行分类
      const classifiedRecords: { [key: string]: CheckinRecord[] } = {};
      records.forEach(record => {
        const checkinTypeName = record.Checkin_Type_Name ? record.Checkin_Type_Name.toString() : 'Unknown'; // 确保 checkinType 不是 undefined
        if (!classifiedRecords[record.Checkin_Type_Name]) {
          classifiedRecords[record.Checkin_Type_Name] = [];
        }
        classifiedRecords[record.Checkin_Type_Name].push(record);
      });
      return classifiedRecords;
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

  @Post('phone')
  @ApiOperation({ summary: 'Create or update a check-in record' })
  @ApiBody({
    description: 'CheckinRecord data to create or update',
    type: CheckinRecord,
    examples: {
      'Example 1': {
        value: {
          phone: '13879339363',
          checkinTypeId: 1,
          quantity: 100,
          unitId: 1,
          completionTime: '2023-01-01'
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Quantity updated successfully' })
  @ApiResponse({ status: 201, description: 'New record created successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async createOrUpdate(@Body() body: {
    phone: string;
    checkinTypeId: string;
    quantity: string;
    unitId: string;
    date: string;
    customer_id: string;
  }): Promise<{ id: number; message: string }> {
    console.log('Received body:', body); // 添加日志
    try {
      const { phone, checkinTypeId, quantity, unitId, date, customer_id } = body;

      const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
      const parsedUnitId = parseInt(unitId, 10);
      const parsedQuantity = parseFloat(quantity);

      const existingRecordId = await this.checkinRecordService.findRecordByFields(
        phone,
        parsedCheckinTypeId,
        parsedUnitId,
        date,
        customer_id
      );

      if (existingRecordId) {
        await this.checkinRecordService.updateQuantity(existingRecordId, parsedQuantity);
        return { id: existingRecordId, message: 'Quantity updated' };
      } else {
        const newRecord = await this.checkinRecordService.create({
          phone,
          checkinTypeId: parsedCheckinTypeId,
          quantity: parsedQuantity,
          unitId: parsedUnitId,
          completionTime: date,
          customer_id: customer_id // 确保 customer_id 被传递
        });
        return { id: newRecord.id, message: 'New record created' };
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
