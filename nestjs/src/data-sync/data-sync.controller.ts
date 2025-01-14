import { Controller, Post, Body } from '@nestjs/common';
import { DataSyncService } from './data-sync.service';

@Controller('data-sync')
export class DataSyncController {
  constructor(private readonly dataSyncService: DataSyncService) {}

  @Post('sync-all')
  async syncAll(
    @Body('startDate') startDate: string,
    @Body('endDate') endDate: string,
  ) {
    return this.dataSyncService.syncAllCustomerDataWithStats(startDate, endDate);
  }
} 