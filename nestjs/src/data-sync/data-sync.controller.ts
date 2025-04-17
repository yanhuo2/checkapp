import {
  Controller,
  Get,
  Query,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DataSyncService } from './data-sync.service';

@ApiTags('data-sync')
@Controller('api/data-sync')
export class DataSyncController {
  constructor(private readonly dataSyncService: DataSyncService) {}

  @Get('sync-all')
  async syncAll(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    // 如果未提供日期参数，使用昨天的日期
    if (!startDate || !endDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const formattedDate = yesterday.toISOString().split('T')[0];
      startDate = formattedDate;
      endDate = formattedDate;
    }

    return this.dataSyncService.syncAllCustomerDataWithStats(
      startDate,
      endDate,
    );
  }

  @Post('clear-data')
  @ApiOperation({ summary: '清除同步的数据' })
  @ApiResponse({ status: 200, description: '数据清除成功' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async clearData() {
    try {
      await this.dataSyncService.clearData();
      return {
        code: 200,
        message: '数据清除成功',
      };
    } catch (error) {
      throw new HttpException(
        error.message || '清除数据失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
