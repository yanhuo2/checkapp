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

  @Get('query')
  @ApiOperation({ summary: 'Retrieve check-in records by phone number and date range' })
  @ApiResponse({ status: 200, description: 'Return matching check-in records', type: [CheckinRecord] })
  @ApiResponse({ status: 400, description: 'Invalid parameters' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByPhone(
    @Query('phone') phone: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string
  ): Promise<CheckinRecord[]> {
    console.log("checkin_record.controller ", { phone, startDate, endDate });
    try {
      // 验证手机号是否提供
      if (!phone) {
        throw new HttpException('Phone number is required', HttpStatus.BAD_REQUEST);
      }

      // 只在提供了日期参数时才验证日期格式
      if (startDate || endDate) {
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
      }

      // 如果没有提供日期参数，则传递 undefined 来查询所有记录
      const records = await this.checkinRecordService.findByPhone(
        phone,
        startDate || undefined,
        endDate || undefined
      );
      
      if (!records || records.length === 0) {
        return [];
      }

      // 直接返回记录数组，不进行分组
      return records;
    } catch (error) {
      throw new HttpException(
        error.message, 
        error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
      );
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
          date: '2023-01-01 09:00:00',
          customer_id: '123456789',
          calories: 300
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Quantity updated successfully' })
  @ApiResponse({ status: 201, description: 'New record created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid date format' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async createOrUpdate(@Body() body: {
    phone: string;
    checkinTypeId: string;
    quantity?: string;
    unitId: string;
    date?: string;
    customer_id: string;
    calories?: number | null;
  }): Promise<{ ID: number; message: string }> {
    try {
      const { phone, checkinTypeId, quantity, unitId, date, customer_id, calories } = body;

      const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
      const parsedUnitId = parseInt(unitId, 10);
      const parsedQuantity = quantity ? parseFloat(quantity) : null;
      const parsedCalories = calories === undefined ? undefined : calories === null ? null : calories;

      // 处理日期
      let formattedDate: string;
      if (!date) {
        // 使用服务器当前时间，确保包含时分秒
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      } else {
        // 验证日期格式必须包含时分秒
        const dateTimeRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
        if (!dateTimeRegex.test(date)) {
          throw new HttpException(
            'Invalid date format. Must be YYYY-MM-DD HH:mm:ss',
            HttpStatus.BAD_REQUEST
          );
        }
        formattedDate = date;
      }

      // 检查该打卡类型是否需要数量
      const checkinGoal = await this.checkinGoalService.findByPhoneAndType(phone, parsedCheckinTypeId);
      if (checkinGoal && checkinGoal.isQuantityRequired && !quantity) {
        throw new HttpException('该打卡类型需要填写数量', HttpStatus.BAD_REQUEST);
      }

      const existingRecordId = await this.checkinRecordService.findRecordByFields(
        phone,
        parsedCheckinTypeId,
        parsedUnitId,
        formattedDate,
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
          formattedDate,
          parsedCalories
        );
        return { ID: recordId, message: 'New record created' };
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
