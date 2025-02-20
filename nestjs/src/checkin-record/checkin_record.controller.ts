import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecord } from './entities/checkin-record.entity';
import { CheckinGoalService } from '../checkin-goal/checkin-goal.service';

@ApiTags('checkin-record')
@Controller('api/checkin-records')
export class CheckinRecordController {
  constructor(
    private readonly checkinRecordService: CheckinRecordService,
    private readonly checkinGoalService: CheckinGoalService
  ) {}

  @Post()
  @ApiOperation({ summary: '创建打卡记录' })
  @ApiResponse({ status: 201, description: '打卡记录创建成功' })
  async create(
    @Body('phone') phone: string,
    @Body('customerId') customerId: string,
    @Body('checkinTypeId') checkinTypeId: number,
    @Body('quantity') quantity: number,
    @Body('unitId') unitId: number,
    @Body('date') date: string,
    @Body('calories') calories?: number
  ) {
    console.log('Controller received request with calories:', calories);
    const recordId = await this.checkinRecordService.createRecord(
      phone,
      customerId,
      checkinTypeId,
      quantity,
      unitId,
      date,
      calories
    );

    return { ID: recordId, message: 'New record created' };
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
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByPhone(
    @Param('phone') phone: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string
  ): Promise<{ [key: string]: CheckinRecord[] }> {
    console.log("checkin_record.controller ", { phone, startDate, endDate });
    try {
      // 验证日期格式
      if ((startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) || 
          (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate))) {
        throw new HttpException('Invalid date format. Use YYYY-MM-DD', HttpStatus.BAD_REQUEST);
      }

      // 如果只提供了一个日期，则另一个也设置为相同的日期
      if (startDate && !endDate) {
        endDate = startDate;
      } else if (!startDate && endDate) {
        startDate = endDate;
      }

      const records = await this.checkinRecordService.findByPhone(phone, startDate, endDate);
      
      if (!records || records.length === 0) {
        return { '未找到记录': [{ message: `未找到手机号 ${phone} 的打卡记录` } as any] };
      }

      // 按 Checkin_Type_ID 进行分类
      const classifiedRecords: { [key: string]: CheckinRecord[] } = {};
      records.forEach(record => {
        // 转换为北京时间，只保留年月日
        if (record.Completion_Time) {
          const utcDate = new Date(record.Completion_Time);
          const beijingDate = new Date(utcDate.getTime() + 8 * 60 * 60 * 1000);
          record.Completion_Time = beijingDate.toISOString().split('T')[0]; // 只取日期部分 YYYY-MM-DD
        }

        const checkinTypeName = record.Checkin_Type_Name ? record.Checkin_Type_Name.toString() : 'Unknown';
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
  @ApiOperation({ summary: '获取打卡记录' })
  @ApiResponse({ status: 200, description: '返回打卡记录' })
  findOne(@Param('id') id: string) {
    return this.checkinRecordService.findOne(+id);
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
          completionTime: '2023-01-01',
          calories: 300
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
    quantity?: string;
    unitId: string;
    date: string;
    customer_id: string;
    calories?: number | null;
  }): Promise<{ ID: number; message: string }> {
    console.log('Received body:', body);
    try {
      const { phone, checkinTypeId, quantity, unitId, date, customer_id, calories } = body;

      const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
      const parsedUnitId = parseInt(unitId, 10);
      const parsedQuantity = quantity ? parseFloat(quantity) : null;
      const parsedCalories = calories === undefined ? undefined : calories === null ? null : calories;

      // 检查该打卡类型是否需要数量
      const checkinGoal = await this.checkinGoalService.findByPhoneAndType(phone, parsedCheckinTypeId);
      if (checkinGoal && checkinGoal.isQuantityRequired && !quantity) {
        throw new Error('该打卡类型需要填写数量');
      }

      const existingRecordId = await this.checkinRecordService.findRecordByFields(
        phone,
        parsedCheckinTypeId,
        parsedUnitId,
        date,
        customer_id
      );

      if (existingRecordId) {
        await this.checkinRecordService.updateQuantity(existingRecordId, parsedQuantity);
        return { ID: existingRecordId, message: 'Quantity updated' };
      } else {
        const recordId = await this.checkinRecordService.createRecord(
          phone,
          customer_id,
          parsedCheckinTypeId,
          parsedQuantity,
          parsedUnitId,
          date,
          parsedCalories
        );
        return { ID: recordId, message: 'New record created' };
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
