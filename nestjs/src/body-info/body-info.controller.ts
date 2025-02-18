import { Controller, Get, Post, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';
import { BodyInfoService } from './body-info.service';

@ApiTags('body-info')
@Controller('api/body-info')
export class BodyInfoController {
  constructor(private readonly bodyInfoService: BodyInfoService) {}

  @Post('submit')
  @ApiOperation({ summary: '提交身体信息' })
  @ApiBody({
    description: '身体信息数据',
    examples: {
      example1: {
        value: {
          phone: "15322680754",
          height: 175.5,
          weight: 65.8,
          waist: 80.0,
          hip: 90.0,
          systolic_pressure: 120,
          diastolic_pressure: 80,
          gender: "M",
          record_time: "2024-03-15 08:00:00"
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: '提交成功' })
  async submitBodyInfo(
    @Body() body: {
      phone: string;
      height?: number;
      weight?: number;
      waist?: number;
      hip?: number;
      systolic_pressure?: number;
      diastolic_pressure?: number;
      gender?: 'M' | 'F';
      record_time: string;
    }
  ) {
    try {
      if (!body.phone || !body.record_time) {
        throw new HttpException('Phone and record_time are required', HttpStatus.BAD_REQUEST);
      }

      return await this.bodyInfoService.submitBodyInfo(body);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to submit body information',
        error.message === 'First time submission requires gender information'
          ? HttpStatus.BAD_REQUEST
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('query')
  @ApiOperation({ summary: '查询身体信息' })
  @ApiQuery({ name: 'phone', required: true, description: '手机号码' })
  @ApiResponse({ status: 200, description: '返回身体信息和体检记录' })
  async getBodyInfo(@Query('phone') phone: string) {
    try {
      if (!phone) {
        throw new HttpException('Phone number is required', HttpStatus.BAD_REQUEST);
      }

      return await this.bodyInfoService.getBodyInfo(phone);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get body information',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
} 