import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { BodyInfoService } from './body-info.service';

@ApiTags('body-info')
@Controller('api/body-info')
export class BodyInfoController {
  constructor(private readonly bodyInfoService: BodyInfoService) { }

  @Post('submit')
  @ApiOperation({ summary: '提交身体信息' })
  @ApiBody({
    description: '身体信息数据',
    examples: {
      example1: {
        value: {
          customerId: 1,
          height: 175.5,
          weight: 65.8,
          waist: 80.0,
          hip: 90.0,
          systolic_pressure: 120,
          diastolic_pressure: 80,
          gender: '男',
          record_time: '2024-03-15 08:00:00',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '提交成功' })
  async submitBodyInfo(
    @Body()
    body: {
      customerId: number;
      height?: number;
      weight?: number;
      waist?: number;
      hip?: number;
      systolic_pressure?: number;
      diastolic_pressure?: number;
      gender?: '男' | '女';
      record_time?: string;
    },
  ) {
    try {
      if (!body.customerId) {
        throw new HttpException('Customer ID is required', HttpStatus.BAD_REQUEST);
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

  @Post('weight-target')
  @ApiOperation({ summary: '提交目标体重信息' })
  @ApiBody({
    description: '目标体重数据',
    examples: {
      example1: {
        value: {
          customerId: 1,
          target_weight: 65.5,
          target_date: '2024-06-30',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '提交成功' })
  async submitWeightTarget(
    @Body() body: { customerId: number; target_weight: number; target_date: string },
  ) {
    try {
      if (!body.customerId || !body.target_weight || !body.target_date) {
        throw new HttpException(
          'Missing required fields',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 验证日期格式
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body.target_date)) {
        throw new HttpException(
          'Invalid date format. Use YYYY-MM-DD',
          HttpStatus.BAD_REQUEST,
        );
      }

      return await this.bodyInfoService.submitWeightTarget(body);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to submit weight target',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('query')
  @ApiOperation({ summary: '查询身体信息' })
  @ApiQuery({ name: 'customerId', required: true, description: '客户ID' })
  @ApiResponse({ status: 200, description: '返回身体信息和体检记录' })
  async getBodyInfo(@Query('customerId') customerId: string) {
    try {
      if (!customerId) {
        throw new HttpException(
          'Customer ID is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      return await this.bodyInfoService.getBodyInfo(+customerId);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get body information',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
