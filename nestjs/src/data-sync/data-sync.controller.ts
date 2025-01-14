import { Controller, Post, Body } from '@nestjs/common';
import { DataSyncService } from './data-sync.service';

@Controller('api/data-sync')
export class DataSyncController {
  constructor(private readonly dataSyncService: DataSyncService) {}

  @Post('sync-all')
  async syncAll(@Body() body: { startDate: string; endDate: string }) {
    return this.dataSyncService.syncAllCustomerDataWithStats(body.startDate, body.endDate);
  }

  @Post('clear-data')
  async clearAllData() {
    return this.dataSyncService.clearAllData();
  }
} 