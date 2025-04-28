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
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { OrderCustomPromptService } from './order-custom-prompt.service';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import {
  CreateOrderCustomPromptDto,
  UpdateOrderCustomPromptDto,
} from './dto/order-custom-prompt.dto';

@ApiTags('order-custom-prompt')
@Controller('api/order-custom-prompts')
export class OrderCustomPromptController {
  constructor(
    private readonly orderCustomPromptService: OrderCustomPromptService,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建订单补充提示词' })
  @ApiBody({ type: CreateOrderCustomPromptDto })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: OrderCustomPrompt,
  })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async create(
    @Body() createDto: CreateOrderCustomPromptDto,
  ): Promise<OrderCustomPrompt> {
    try {
      return this.orderCustomPromptService.create(createDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':orderId')
  @ApiOperation({ summary: '获取订单的补充提示词' })
  @ApiParam({ name: 'orderId', description: '订单ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    type: OrderCustomPrompt,
  })
  @ApiResponse({ status: 404, description: '未找到' })
  async findOne(@Param('orderId', ParseIntPipe) orderId: number): Promise<any> {
    try {
      const customPrompt =
        await this.orderCustomPromptService.findByOrderId(orderId);
      if (!customPrompt) {
        return { orderId, customPrompt: '' };
      }
      return customPrompt;
    } catch (error) {
      console.error(
        `Error fetching custom prompt for order ${orderId}:`,
        error,
      );
      return { orderId, customPrompt: '' };
    }
  }

  @Put(':orderId')
  @ApiOperation({ summary: '更新订单的补充提示词' })
  @ApiParam({ name: 'orderId', description: '订单ID' })
  @ApiBody({ type: UpdateOrderCustomPromptDto })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: OrderCustomPrompt,
  })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async update(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Body() updateDto: UpdateOrderCustomPromptDto,
  ): Promise<OrderCustomPrompt> {
    try {
      return this.orderCustomPromptService.update(orderId, updateDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':orderId')
  @ApiOperation({ summary: '删除订单的补充提示词' })
  @ApiParam({ name: 'orderId', description: '订单ID' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async remove(@Param('orderId', ParseIntPipe) orderId: number): Promise<void> {
    try {
      await this.orderCustomPromptService.remove(orderId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
