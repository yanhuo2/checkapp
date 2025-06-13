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
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';
import { CreateAdviceDto } from './dto/create-advice.dto';
import { UpdateAdviceDto } from './dto/update-advice.dto';
import { Request } from 'express';

@ApiTags('advice')
@Controller('api/advice')
export class AdviceController {
  constructor(private readonly adviceService: AdviceService) {}

  @Post()
  @ApiOperation({ summary: '创建建议' })
  async create(@Body() createAdviceDto: CreateAdviceDto) {
    try {
      const advices = await this.adviceService.create(createAdviceDto);
      return {
        code: 200,
        message: '建议创建成功',
        data: advices,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '建议创建失败',
        data: null,
      };
    }
  }

  @Post('create-or-update')
  @ApiOperation({ summary: '创建或更新建议' })
  async createOrUpdate(@Body() createAdviceDto: CreateAdviceDto) {
    try {
      const advices = await this.adviceService.createOrUpdate(createAdviceDto);
      return {
        code: 200,
        message: '建议创建或更新成功',
        data: advices,
      };
    } catch (error) {
      throw new HttpException(
        {
          code: 500,
          message: error.message || '建议创建或更新失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all advices' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of advices',
    type: [Advice],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Advice[]> {
    try {
      return this.adviceService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('approval-status/:customerId')
  @ApiOperation({ summary: '获取客户建议的审核状态' })
  @ApiParam({ name: 'customerId', description: '客户ID', required: true })
  async getApprovalStatus(@Param('customerId') customerId: string) {
    try {
      const status = await this.adviceService.getApprovalStatus(Number(customerId));
      return {
        code: 200,
        message: '获取审核状态成功',
        data: status,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取审核状态失败',
        data: null,
      };
    }
  }

  @Put('approve/:adviceId')
  @ApiOperation({ summary: '审核通过建议' })
  @ApiParam({ name: 'adviceId', description: '建议ID', required: true })
  @ApiBody({
    description: '审核信息',
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'number', description: '审核用户ID' },
      },
      required: ['userId'],
    },
  })
  async approveAdvice(
    @Param('adviceId') adviceId: string,
    @Body() body: { userId: number },
  ) {
    try {
      await this.adviceService.approveAdvice(Number(adviceId), body.userId);
      return {
        code: 200,
        message: '建议审核通过',
        data: null,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '审核失败',
        data: null,
      };
    }
  }

  @Put('reject/:adviceId')
  @ApiOperation({ summary: '退回建议修改' })
  @ApiParam({ name: 'adviceId', description: '建议ID', required: true })
  @ApiBody({
    description: '退回信息',
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'number', description: '操作用户ID' },
        reason: { type: 'string', description: '退回原因' },
      },
      required: ['userId'],
    },
  })
  async rejectAdvice(
    @Param('adviceId') adviceId: string,
    @Body() body: { userId: number; reason?: string },
  ) {
    try {
      await this.adviceService.rejectAdvice(Number(adviceId), body.userId, body.reason);
      return {
        code: 200,
        message: '建议已退回修改',
        data: null,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '退回失败',
        data: null,
      };
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get advice by ID' })
  @ApiParam({ name: 'id', description: 'Advice ID', required: true })
  @ApiResponse({ status: 200, description: 'Return advice details' })
  @ApiResponse({ status: 404, description: 'Advice not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string) {
    try {
      const advice = await this.adviceService.findOne(+id);
      if (!advice) {
        throw new HttpException('Advice not found', HttpStatus.NOT_FOUND);
      }
      return advice;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('by-customer/:customerId')
  @ApiOperation({ summary: '根据客户ID获取建议' })
  @ApiParam({ name: 'customerId', description: '客户ID', required: true })
  async getByCustomerId(@Param('customerId') customerId: string) {
    try {
      const advices = await this.adviceService.getByCustomerID(Number(customerId));
      
      return {
        code: 200,
        message: '获取建议成功',
        data: advices || [],
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取建议失败',
        data: [],
      };
    }
  }

  @Get('by-customer-number/:customerNumber')
  @ApiOperation({ summary: '根据客户编号获取建议' })
  @ApiParam({ name: 'customerNumber', description: '客户编号', required: true })
  async getByCustomerNumber(@Param('customerNumber') customerNumber: string) {
    try {
      const advices = await this.adviceService.getByCustomerNumber(customerNumber);
      
      return {
        code: 200,
        message: '获取建议成功',
        data: advices || [],
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取建议失败',
        data: [],
      };
    }
  }

  @Get('byOrderId/:orderId')
  @ApiOperation({ summary: '根据订单ID获取建议（兼容接口，实际使用customerId）' })
  @ApiParam({ name: 'orderId', description: '客户ID（兼容参数名）', required: true })
  async getByOrderId(@Param('orderId') orderId: string) {
    try {
      const advices = await this.adviceService.getByCustomerID(Number(orderId));
      
      return {
        code: 200,
        message: '获取建议成功',
        data: advices || [],
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取建议失败',
        data: [],
      };
    }
  }

  @Get('byOrderID/:orderId')
  @ApiOperation({ summary: '根据订单ID获取建议（兼容旧接口，实际使用customerId）' })
  @ApiParam({ name: 'orderId', description: '客户ID（兼容参数名）', required: true })
  async getByOrderID(@Param('orderId') orderId: string) {
    try {
      const advices = await this.adviceService.getByCustomerID(Number(orderId));
      
      return {
        code: 200,
        message: '获取建议成功',
        data: advices || [],
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取建议失败',
        data: [],
      };
    }
  }

  @Get('by-order-id/:orderId')
  @ApiOperation({ summary: '根据订单数字ID获取建议（兼容接口，实际使用customerId）' })
  @ApiParam({ name: 'orderId', description: '客户ID（兼容参数名）', required: true })
  async getByOrderNumericID(@Param('orderId') orderId: string) {
    try {
      const advices = await this.adviceService.getByCustomerID(Number(orderId));
      
      return {
        code: 200,
        message: '获取建议成功',
        data: advices || [],
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取建议失败',
        data: [],
      };
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an advice by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice to update',
    required: true,
    example: 1,
  })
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
  async update(
    @Param('id') id: string,
    @Body() advice: Partial<Advice>,
  ): Promise<Advice> {
    try {
      return this.adviceService.update(+id, advice);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an advice by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Advice deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.adviceService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put('update-by-customer/:customerID')
  @ApiOperation({ summary: '根据客户ID批量更新建议' })
  @ApiParam({ name: 'customerID', description: '客户ID', required: true })
  async updateByCustomerID(
    @Param('customerID') customerID: string,
    @Body() updateAdvices: UpdateAdviceDto[],
  ) {
    try {
      await this.adviceService.updateByCustomerID(customerID, updateAdvices);
      return {
        code: 200,
        message: '建议更新成功',
        data: null,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '建议更新失败',
        data: null,
      };
    }
  }

  @Put('update-by-order/:orderID')
  @ApiOperation({ summary: '根据订单ID批量更新建议（兼容接口）' })
  @ApiParam({ name: 'orderID', description: '客户ID（兼容参数名）', required: true })
  async updateByOrderID(
    @Param('orderID') orderID: string,
    @Body() updateAdvices: UpdateAdviceDto[],
  ) {
    try {
      await this.adviceService.updateMultiple(updateAdvices);
      return {
        code: 200,
        message: '建议更新成功',
        data: null,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '建议更新失败',
        data: null,
      };
    }
  }

  @Post('generate-all-pending')
  @ApiOperation({ summary: '生成所有待处理的AI建议' })
  async generateAllPendingAdvice() {
    try {
      const result = await this.adviceService.generateAllPendingAdvice();
      return {
        code: 200,
        message: '批量生成AI建议完成',
        data: result,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '批量生成AI建议失败',
        data: null,
      };
    }
  }

  @Post('generate-ai/:customerID')
  @ApiOperation({ summary: '为特定客户生成AI建议' })
  @ApiParam({ name: 'customerID', description: '客户ID', required: true })
  async generateAIAdvice(@Param('customerID') customerID: string) {
    try {
      const result = await this.adviceService.generateAIAdvice(customerID);
      return {
        code: 200,
        message: 'AI建议生成成功',
        data: result,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || 'AI建议生成失败',
        data: null,
      };
    }
  }

  @Get('history/:id')
  @ApiOperation({ summary: '获取建议的修改历史' })
  @ApiParam({ name: 'id', description: '建议ID', required: true })
  async getAdviceHistory(@Param('id') id: string, @Req() req: Request) {
    try {
      const history = await this.adviceService.getAdviceHistory(id);
      return {
        code: 200,
        message: '获取历史记录成功',
        data: history,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取历史记录失败',
        data: [],
      };
    }
  }

  @Get('history/all/list')
  @ApiOperation({ summary: '获取所有建议的修改历史' })
  async getAllAdviceHistory(@Req() req: Request) {
    try {
      const history = await this.adviceService.getAllAdviceHistory();
      return {
        code: 200,
        message: '获取历史记录成功',
        data: history,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取历史记录失败',
        data: [],
      };
    }
  }

  @Get('latest-log/:customerId')
  @ApiOperation({ summary: '获取客户的最新建议日志' })
  @ApiParam({ name: 'customerId', description: '客户ID', required: true })
  async getLatestAdviceLog(@Param('customerId') customerId: string) {
    try {
      const log = await this.adviceService.getLatestAdviceLog(customerId);
      return {
        code: 200,
        message: '获取最新日志成功',
        data: log,
      };
    } catch (error) {
      return {
        code: 500,
        message: error.message || '获取最新日志失败',
        data: null,
      };
    }
  }

}
