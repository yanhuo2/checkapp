import {
  Controller,
  Put,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CustomerEditService } from './customer-edit.service';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@ApiTags('customer-edit')
@Controller('api/customers')
export class CustomerEditController {
  private readonly logger = new Logger(CustomerEditController.name);

  constructor(private readonly customerEditService: CustomerEditService) {}

  @Put('update')
  @ApiOperation({ summary: '更新客户信息' })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 400, description: '输入数据验证失败' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async updateCustomer(@Body() updateCustomerDto: UpdateCustomerDto) {
    try {
      const result =
        await this.customerEditService.updateCustomer(updateCustomerDto);
      return {
        success: true,
        message: '客户信息更新成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`更新客户信息失败: ${error.message}`, error.stack);
      
      // 根据错误类型返回不同的状态码
      // 验证错误返回400，其他错误返回500
      const statusCode = 
        error.message.includes('格式不正确') || 
        error.message.includes('必须在') || 
        error.message.includes('长度必须') || 
        error.message.includes('必须为') || 
        error.message.includes('无效') 
          ? HttpStatus.BAD_REQUEST 
          : HttpStatus.INTERNAL_SERVER_ERROR;
      
      throw new HttpException(
        {
          success: false,
          message: error.message || '更新客户信息失败',
          error: error.name,
        },
        statusCode,
      );
    }
  }
}
