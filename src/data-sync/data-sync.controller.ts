import {
  Controller,
  Get,
  Query,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DataSyncService } from './data-sync.service';
import { MultiHospitalSyncService } from './multi-hospital-sync.service';
import { ExcelImportService } from '../excel-import/excel-import.service';

@ApiTags('data-sync')
@Controller('api/data-sync')
export class DataSyncController {
  constructor(
    private readonly dataSyncService: DataSyncService,
    private readonly multiHospitalSyncService: MultiHospitalSyncService,
    private readonly excelImportService: ExcelImportService,
  ) {}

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

  @Get('test-physical-exam')
  @ApiOperation({ summary: '测试体检数据同步' })
  @ApiQuery({ name: 'orderId', required: true, description: '订单ID' })
  @ApiQuery({ name: 'orderCode', required: true, description: '订单编号' })
  @ApiQuery({ name: 'customerId', required: true, description: '客户身份证号' })
  @ApiQuery({ name: 'apiId', required: true, description: 'API配置ID' })
  async testPhysicalExamSync(
    @Query('orderId') orderId: string,
    @Query('orderCode') orderCode: string,
    @Query('customerId') customerId: string,
    @Query('apiId') apiId: string,
  ) {
    try {
      // 获取API配置
      const apiConfigs = await this.multiHospitalSyncService.getEnabledHospitalApis();
      const apiConfig = apiConfigs.find(config => config.id === parseInt(apiId));
      
      if (!apiConfig) {
        return {
          success: false,
          message: `找不到ID为 ${apiId} 的API配置`
        };
      }
      
      // 处理体检数据
      await this.multiHospitalSyncService.processPhysicalExamData(
        orderId,
        orderCode,
        customerId,
        apiConfig
      );
      
      return {
        success: true,
        message: '体检数据同步成功'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        stack: error.stack
      };
    }
  }
}
