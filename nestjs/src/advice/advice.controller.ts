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
      return {
        code: 500,
        message: error.message || '建议创建或更新失败',
        data: null,
      };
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

  @Get('by-order/:orderId')
  @ApiOperation({ summary: '根据订单ID获取建议' })
  async getByOrderId(@Param('orderId') orderId: string) {
    try {
      // 先根据UUID格式的OrderID查询对应的Orders表ID
      const advices = await this.adviceService.getByOrderUUID(orderId);
      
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
  @ApiOperation({ summary: '根据订单ID获取建议（兼容旧接口）' })
  async getByOrderID(@Param('orderId') orderId: string) {
    try {
      // 先根据UUID格式的OrderID查询对应的Orders表ID
      const advices = await this.adviceService.getByOrderUUID(orderId);
      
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
  @ApiOperation({ summary: '根据订单数字ID获取建议' })
  @ApiParam({ name: 'orderId', description: '订单数字ID', required: true })
  async getByOrderNumericID(@Param('orderId') orderId: string) {
    try {
      // 直接使用数字ID查询建议
      const advices = await this.adviceService.getByOrderID(orderId);
      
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

  @Put('UpdateByOrderID/:orderID')
  @ApiOperation({ summary: '根据订单ID批量更新建议' })
  @ApiParam({ name: 'orderID', description: '订单ID（数字ID）', required: true })
  @ApiBody({
    description: '建议更新数组',
    type: [UpdateAdviceDto],
  })
  async updateByOrderID(
    @Param('orderID') orderID: string,
    @Body() updateAdvices: UpdateAdviceDto[],
  ) {
    try {
      await this.adviceService.updateByOrderID(orderID, updateAdvices);
      return {
        code: 200,
        message: '建议更新成功',
        data: null,
      };
    } catch (error) {
      console.error('Error in updateByOrderID:', error);
      return {
        code: 500,
        message: error.message || '建议更新失败',
        data: null,
      };
    }
  }

  @Get('generate/pending')
  @ApiOperation({ summary: 'Generate AI advice for all pending orders' })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async generateAllPendingAdvice() {
    try {
      const result = await this.adviceService.generateAllPendingAdvice();
      return result;
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('generate/:orderID')
  @ApiOperation({ summary: 'Generate AI advice for an order' })
  @ApiParam({
    name: 'orderID',
    description: 'Order ID to generate advice for',
    required: true,
  })
  @ApiResponse({ status: 200, description: 'AI advice generated successfully' })
  @ApiResponse({
    status: 404,
    description: 'Order not found or no prompts available',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async generateAIAdvice(@Param('orderID') orderID: string) {
    try {
      const result = await this.adviceService.generateAIAdvice(orderID);
      return result;
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('history/:id')
  @ApiOperation({ summary: '获取建议内容修改历史' })
  @ApiParam({ name: 'id', description: '建议ID' })
  @ApiResponse({ status: 200, description: '成功获取历史记录' })
  async getAdviceHistory(@Param('id') id: string, @Req() req: Request) {
    try {
      // 检查用户是否登录
      if (!req.session?.userId) {
        throw new HttpException('未登录', HttpStatus.UNAUTHORIZED);
      }

      const history = await this.adviceService.getAdviceHistory(id);
      return history;
    } catch (error) {
      throw new HttpException(
        error.message || '获取历史记录失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('history/all')
  @ApiOperation({ summary: '获取所有建议内容修改历史' })
  @ApiResponse({ status: 200, description: '成功获取历史记录' })
  async getAllAdviceHistory(@Req() req: Request) {
    try {
      // 检查用户是否登录
      if (!req.session?.userId) {
        throw new HttpException('未登录', HttpStatus.UNAUTHORIZED);
      }

      const history = await this.adviceService.getAllAdviceHistory();
      return history;
    } catch (error) {
      throw new HttpException(
        error.message || '获取历史记录失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('latest-log/:orderId')
  @ApiOperation({ summary: '获取订单最新的建议日志' })
  @ApiParam({ name: 'orderId', description: '订单ID' })
  @ApiResponse({ status: 200, description: '成功获取最新日志' })
  async getLatestAdviceLog(@Param('orderId') orderId: string) {
    try {
      console.log('Getting latest log for order:', orderId);
      const latestLog = await this.adviceService.getLatestAdviceLog(orderId);
      return {
        code: 200,
        data: latestLog || null,
        message: latestLog ? '获取成功' : '未找到日志',
      };
    } catch (error) {
      console.error('Error in getLatestAdviceLog:', error);
      throw new HttpException(
        {
          code: 500,
          message: error.message || '获取最新日志失败',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
