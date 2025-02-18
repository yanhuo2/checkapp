import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { BodyInfoService } from './body-info.service';

@ApiTags('body-info')
@Controller('api/body-info')
export class BodyInfoController {
  constructor(private readonly bodyInfoService: BodyInfoService) {}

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