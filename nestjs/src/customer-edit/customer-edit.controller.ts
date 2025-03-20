import {
  Controller,
  Put,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CustomerEditService } from './customer-edit.service';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@ApiTags('customer-edit')
@Controller('api/customers')
export class CustomerEditController {
  constructor(private readonly customerEditService: CustomerEditService) {}

  @Put('update')
  @ApiOperation({ summary: '更新客户信息' })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiResponse({ status: 200, description: '更新成功' })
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
      throw new HttpException(
        error.message || '更新客户信息失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
