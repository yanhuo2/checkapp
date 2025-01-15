import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { DataSyncService } from './data-sync.service';

@Controller('api/data-sync')
export class DataSyncController {
  constructor(private readonly dataSyncService: DataSyncService) {}

  @Get('sync-all')
  async syncAll(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    // 如果未提供日期参数，使用昨天的日期
    if (!startDate || !endDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const formattedDate = yesterday.toISOString().split('T')[0];
      startDate = formattedDate;
      endDate = formattedDate;
    }
    
    return this.dataSyncService.syncAllCustomerDataWithStats(startDate, endDate);
  }

  @Post('clear-data')
  async clearAllData() {
    return this.dataSyncService.clearAllData();
  }
} 