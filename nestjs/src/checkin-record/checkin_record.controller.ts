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
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecord } from './entities/checkin-record.entity';
import { CheckinGoalService } from '../checkin-goal/checkin-goal.service';
import { Logger } from '@nestjs/common';

@ApiTags('checkin-record')
@Controller('api/checkin-records')
export class CheckinRecordController {
  private readonly logger = new Logger(CheckinRecordController.name);

  constructor(
    private readonly checkinRecordService: CheckinRecordService,
    private readonly checkinGoalService: CheckinGoalService,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建打卡记录' })
  @ApiResponse({ status: 201, description: '打卡记录创建成功' })
  async create(
    @Body('phone') phone: string,
    @Body('customerId') customerId: number,
    @Body('checkinTypeId') checkinTypeId: number,
    @Body('quantity') quantity: number,
    @Body('unitId') unitId: number,
    @Body('date') date: string,
  ) {
    const recordId = await this.checkinRecordService.createRecord(
      phone,
      customerId,
      checkinTypeId,
      quantity,
      unitId,
      date,
      undefined, // 不传入calories，由服务端计算
    );

    return { ID: recordId, message: 'New record created' };
  }

  @Get('query')
  @ApiOperation({
    summary: 'Retrieve check-in records by phone number and date range',
  })
  @ApiResponse({
    status: 200,
    description: 'Return matching check-in records',
    type: [CheckinRecord],
  })
  @ApiResponse({ status: 400, description: 'Invalid parameters' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByPhone(
    @Query('phone') phone: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ): Promise<CheckinRecord[]> {
    console.log('checkin_record.controller ', { phone, startDate, endDate });
    try {
      // 验证手机号是否提供
      if (!phone) {
        throw new HttpException(
          'Phone number is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 只在提供了日期参数时才验证日期格式
      if (startDate || endDate) {
        // 验证日期格式
        if (
          (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) ||
          (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate))
        ) {
          throw new HttpException(
            'Invalid date format. Use YYYY-MM-DD',
            HttpStatus.BAD_REQUEST,
          );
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
        endDate || undefined,
      );

      if (!records || records.length === 0) {
        return [];
      }

      // 直接返回记录数组，不进行分组
      return records;
    } catch (error) {
      throw new HttpException(
        error.message,
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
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
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in record to update',
    required: true,
    example: 1,
  })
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
  @ApiResponse({
    status: 200,
    description: 'Check-in record updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() checkinRecord: Partial<CheckinRecord>,
  ): Promise<CheckinRecord> {
    try {
      return this.checkinRecordService.update(+id, checkinRecord);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete('delete/:id')
  @ApiOperation({ summary: '删除运动记录' })
  @ApiParam({ name: 'id', description: '要删除的运动记录ID', required: true })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async deleteRecord(
    @Param('id') id: string,
  ): Promise<{ code: number; message: string; data: null }> {
    try {
      // 检查记录是否存在
      const record = await this.checkinRecordService.findOne(+id);
      if (!record) {
        throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
      }

      // 删除记录
      await this.checkinRecordService.remove(+id);

      return {
        code: 200,
        message: '删除成功',
        data: null,
      };
    } catch (error) {
      this.logger.error(
        `Error deleting checkin record (id: ${id}):`,
        error.message,
      );
      throw new HttpException(
        error.message || 'Failed to delete record',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('phone')
  @ApiOperation({ summary: '添加或更新打卡记录' })
  @ApiBody({
    description: '打卡记录数据',
    examples: {
      'Example 1': {
        value: {
          phone: '13879339363',
          checkinTypeId: 1,
          quantity: 100,
          unitId: 1,
          date: '2023-01-01 09:00:00',
          customer_id: '123456789', // 这里传入的是身份证号，不是数据库ID
        },
      },
      'Example 2': {
        value: {
          id: 123, // 如果提供id则更新记录
          phone: '13879339363',
          checkinTypeId: 1,
          quantity: 100,
          unitId: 1,
          date: '2023-01-01 09:00:00',
          customer_id: '123456789', // 这里传入的是身份证号，不是数据库ID
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 201, description: '创建成功' })
  @ApiResponse({ status: 400, description: '无效的日期格式' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async createOrUpdate(
    @Body()
    body: {
      id?: number;
      phone: string;
      checkinTypeId: string;
      quantity?: string;
      unitId: string;
      date?: string;
      customer_id: string; // 注意：这里接收的是身份证号，不是数据库ID
    },
  ): Promise<{ ID: number; message: string }> {
    try {
      const { id, phone, checkinTypeId, quantity, unitId, date, customer_id } =
        body;

      this.logger.debug(`接收参数 - 身份证号: ${customer_id}, 手机号: ${phone}`);

      const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
      const parsedUnitId = parseInt(unitId, 10);
      const parsedQuantity = quantity ? parseFloat(quantity) : null;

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
            HttpStatus.BAD_REQUEST,
          );
        }
        formattedDate = date;
      }

      // 检查该打卡类型是否需要数量
      const checkinGoal = await this.checkinGoalService.findByPhoneAndType(
        phone,
        parsedCheckinTypeId,
      );
      if (checkinGoal && checkinGoal.isQuantityRequired && !quantity) {
        throw new HttpException(
          '该打卡类型需要填写数量',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 根据身份证号查询数据库客户ID
      let dbCustomerId: number;
      try {
        this.logger.debug(`开始查询客户ID - 身份证号: ${customer_id}`);
        
        // 首先通过身份证号(Customer_Number)查询客户ID
        const customerByIdCardResult = await this.checkinRecordService.findCustomerIdByNumber(customer_id);
        
        if (customerByIdCardResult) {
          dbCustomerId = customerByIdCardResult;
          this.logger.debug(`通过身份证号找到客户ID: ${dbCustomerId}`);
        } else {
          // 如果通过身份证号找不到，尝试通过手机号查找
          this.logger.debug(`通过身份证号未找到客户，尝试通过手机号查找: ${phone}`);
          const customerByPhoneResult = await this.checkinRecordService.findCustomerIdByPhone(phone);
          
          if (customerByPhoneResult) {
            dbCustomerId = customerByPhoneResult;
            this.logger.debug(`通过手机号找到客户ID: ${dbCustomerId}`);
          } else {
            // 如果都找不到，抛出异常
            throw new HttpException(
              `未找到对应的客户记录，身份证号: ${customer_id}, 手机号: ${phone}`,
              HttpStatus.NOT_FOUND,
            );
          }
        }
      } catch (error) {
        this.logger.error(`查询客户ID失败: ${error.message}`);
        if (error instanceof HttpException) {
          throw error;
        }
        throw new HttpException(
          `查询客户ID失败: ${error.message}`,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      // 如果提供了id，则更新记录
      if (id) {
        this.logger.debug(`更新记录 ID: ${id}, 使用客户ID: ${dbCustomerId}`);
        const result = await this.checkinRecordService.updateRecordById(
          id,
          phone,
          dbCustomerId, // 使用查询到的数据库ID，而不是身份证号
          parsedCheckinTypeId,
          parsedQuantity,
          parsedUnitId,
          formattedDate,
          undefined, // 不传入calories，由服务端计算
        );
        return { ID: result.ID, message: '记录更新成功' };
      }

      // 不再检查相同时间、相同类型的记录，允许一天多次打卡
      // 直接创建新记录
      this.logger.debug(`创建新记录，使用客户ID: ${dbCustomerId}`);
      const recordId = await this.checkinRecordService.createRecord(
        phone,
        dbCustomerId, // 使用查询到的数据库ID，而不是身份证号
        parsedCheckinTypeId,
        parsedQuantity,
        parsedUnitId,
        formattedDate,
        undefined, // 不传入calories，由服务端计算
      );
      return { ID: recordId, message: '新记录创建成功' };
    } catch (error) {
      this.logger.error(`创建/更新记录失败: ${error.message}`);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
