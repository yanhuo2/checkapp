import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CustomerPhoneService } from './customer-phone.service';
import { CreateCustomerPhoneDto } from './dto/create-customer-phone.dto';
import { UpdateCustomerPhoneDto } from './dto/update-customer-phone.dto';

/**
 * 客户手机号码管理控制器
 */
@ApiTags('customer-phone')
@Controller('api/customer-phone')
export class CustomerPhoneController {
  constructor(private readonly customerPhoneService: CustomerPhoneService) {}

  /**
   * 获取客户的所有手机号码
   */
  @Get('customer/:customerId')
  @ApiOperation({ summary: '获取客户的所有手机号码' })
  @ApiParam({ name: 'customerId', description: '客户ID' })
  @ApiResponse({ status: 200, description: '返回客户的所有手机号码' })
  async findByCustomerId(@Param('customerId') customerId: string) {
    try {
      const phones = await this.customerPhoneService.findByCustomerId(parseInt(customerId));
      return {
        success: true,
        message: '获取成功',
        data: phones,
      };
    } catch (error) {
      throw new HttpException(
        error.message || '获取手机号码失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 添加客户手机号码
   */
  @Post()
  @ApiOperation({ summary: '添加客户手机号码' })
  @ApiBody({ type: CreateCustomerPhoneDto })
  @ApiResponse({ status: 201, description: '添加成功' })
  async create(@Body() createDto: CreateCustomerPhoneDto) {
    try {
      const phone = await this.customerPhoneService.create(createDto);
      return {
        success: true,
        message: '添加成功',
        data: phone,
      };
    } catch (error) {
      if (error.message.includes('已被其他客户使用')) {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }
      throw new HttpException(
        error.message || '添加手机号码失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 更新手机号码
   */
  @Put(':id')
  @ApiOperation({ summary: '更新手机号码' })
  @ApiParam({ name: 'id', description: '手机号码记录ID' })
  @ApiBody({ type: UpdateCustomerPhoneDto })
  @ApiResponse({ status: 200, description: '更新成功' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateCustomerPhoneDto) {
    try {
      const phone = await this.customerPhoneService.update(parseInt(id), updateDto);
      return {
        success: true,
        message: '更新成功',
        data: phone,
      };
    } catch (error) {
      if (error.message.includes('不存在')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('已被其他客户使用')) {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }
      throw new HttpException(
        error.message || '更新手机号码失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 删除手机号码
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除手机号码' })
  @ApiParam({ name: 'id', description: '手机号码记录ID' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async delete(@Param('id') id: string) {
    try {
      await this.customerPhoneService.delete(parseInt(id));
      return {
        success: true,
        message: '删除成功',
      };
    } catch (error) {
      if (error.message.includes('不存在')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      if (error.message.includes('至少需要保留')) {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }
      throw new HttpException(
        error.message || '删除手机号码失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 设置主要号码
   */
  @Put(':id/set-primary')
  @ApiOperation({ summary: '设置为主要号码' })
  @ApiParam({ name: 'id', description: '手机号码记录ID' })
  @ApiResponse({ status: 200, description: '设置成功' })
  async setPrimary(@Param('id') id: string) {
    try {
      const phone = await this.customerPhoneService.setPrimary(parseInt(id));
      return {
        success: true,
        message: '设置成功',
        data: phone,
      };
    } catch (error) {
      if (error.message.includes('不存在')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        error.message || '设置主要号码失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

