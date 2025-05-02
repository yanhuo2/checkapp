import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  Render,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { DataSyncService } from './data-sync.service';
import { MultiHospitalSyncService } from './multi-hospital-sync.service';

@ApiTags('batch-sync')
@Controller('api/batch-sync')
export class BatchSyncController {
  constructor(
    private readonly dataSyncService: DataSyncService,
    private readonly multiHospitalSyncService: MultiHospitalSyncService,
  ) {}

  @Get('page')
  @Render('BatchSync')
  getPage() {
    return {
      title: '批量数据同步',
    };
  }

  // 执行单天数据同步 data-sync/sync-all
  @Post('sync-day')
  @ApiOperation({ summary: '同步单天数据' })
  @ApiResponse({ status: 200, description: '同步成功' })
  async syncDay(@Body() data: { date: string }) {
    try {
      const { date } = data;
      if (!date) {
        throw new HttpException('日期不能为空', HttpStatus.BAD_REQUEST);
      }

      const result = await this.dataSyncService.syncAllCustomerDataWithStats(
        date,
        date,
      );

      return {
        success: true,
        message: `${date} 数据同步完成`,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: `同步失败: ${error.message}`,
      };
    }
  }

  // 执行单天多医院同步 multi-hospital-sync/sync
  @Post('sync-hospital-day')
  @ApiOperation({ summary: '同步单天多医院数据' })
  @ApiResponse({ status: 200, description: '同步成功' })
  async syncHospitalDay(@Body() data: { date: string }) {
    try {
      const { date } = data;
      if (!date) {
        throw new HttpException('日期不能为空', HttpStatus.BAD_REQUEST);
      }

      const result = await this.multiHospitalSyncService.syncAllHospitalsData(
        date,
        date,
      );

      return {
        success: true,
        message: `${date} 医院数据同步完成`,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: `同步失败: ${error.message}`,
      };
    }
  }

  // 获取同步状态
  @Get('status')
  @ApiOperation({ summary: '获取同步状态' })
  async getSyncStatus() {
    try {
      const completedDates = global['batchSyncCompletedDates'] || [];
      return {
        success: true,
        data: {
          isRunning: global['batchSyncRunning'] || false,
          currentDate: global['batchSyncCurrentDate'] || null,
          progress: {
            current: global['batchSyncProgress'] || 0,
            total: global['batchSyncTotal'] || 0,
          },
          startDate: global['batchSyncStartDate'] || null,
          endDate: global['batchSyncEndDate'] || null,
          errors: global['batchSyncErrors'] || [],
          completedDates: completedDates,
          completedDatesCount: completedDates.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `获取状态失败: ${error.message}`,
      };
    }
  }

  // 开始批量同步
  @Post('start')
  @ApiOperation({ summary: '开始批量同步' })
  async startBatchSync(@Body() data: { startDate: string; endDate: string; syncType: string }) {
    try {
      const { startDate, endDate, syncType } = data;
      
      if (!startDate || !endDate) {
        throw new HttpException('开始日期和结束日期不能为空', HttpStatus.BAD_REQUEST);
      }
      
      // 如果已经在运行，返回错误
      if (global['batchSyncRunning']) {
        return {
          success: false,
          message: '批量同步任务已在运行中',
        };
      }
      
      // 初始化全局状态
      global['batchSyncRunning'] = true;
      global['batchSyncStartDate'] = startDate;
      global['batchSyncEndDate'] = endDate;
      global['batchSyncCurrentDate'] = startDate;
      global['batchSyncErrors'] = [];
      global['batchSyncCompletedDates'] = [];
      
      // 计算总天数
      const start = new Date(startDate);
      const end = new Date(endDate);
      const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      global['batchSyncTotal'] = totalDays;
      global['batchSyncProgress'] = 0;
      
      // 异步执行批量同步
      this.runBatchSync(startDate, endDate, syncType);
      
      return {
        success: true,
        message: `批量同步任务已启动，从 ${startDate} 到 ${endDate}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `启动批量同步失败: ${error.message}`,
      };
    }
  }
  
  // 停止批量同步
  @Post('stop')
  @ApiOperation({ summary: '停止批量同步' })
  async stopBatchSync() {
    try {
      // 设置停止标志
      global['batchSyncRunning'] = false;
      // 增加一个强制停止的标志
      global['batchSyncForceStop'] = true;
      
      // 设置一个延时，确保异步操作有时间注意到停止标志
      setTimeout(() => {
        // 确保任务确实停止了
        if (global['batchSyncCurrentTask']) {
          try {
            // 尝试中断当前任务（如果可能）
            global['batchSyncCurrentTask'].cancel?.();
          } catch (e) {
            console.error('无法取消当前任务:', e);
          }
        }
        
        // 再次确认停止状态
        global['batchSyncRunning'] = false;
        global['batchSyncForceStop'] = false;
        console.log('批量同步任务已强制停止');
      }, 1000);
      
      return {
        success: true,
        message: '批量同步任务已停止',
      };
    } catch (error) {
      return {
        success: false,
        message: `停止批量同步失败: ${error.message}`,
      };
    }
  }
  
  // 异步执行批量同步的私有方法
  private async runBatchSync(startDate: string, endDate: string, syncType: string) {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      let currentDate = new Date(startDate);
      
      // 重置进度计数以确保准确性
      global['batchSyncProgress'] = 0;
      // 重置强制停止标志
      global['batchSyncForceStop'] = false;
      
      while (currentDate <= end && global['batchSyncRunning']) {
        // 如果检测到强制停止标志，立即终止
        if (global['batchSyncForceStop']) {
          console.log('检测到强制停止信号，中断同步');
          break;
        }
        
        const dateString = currentDate.toISOString().split('T')[0];
        global['batchSyncCurrentDate'] = dateString;
        
        try {
          // 保存当前任务的引用，以便能够取消它
          let syncTask;
          
          // 根据同步类型选择同步方法
          if (syncType === 'hospital') {
            syncTask = this.multiHospitalSyncService.syncAllHospitalsData(dateString, dateString);
          } else {
            syncTask = this.dataSyncService.syncAllCustomerDataWithStats(dateString, dateString);
          }
          
          // 保存任务引用用于可能的取消
          global['batchSyncCurrentTask'] = syncTask;
          
          // 等待任务完成
          await syncTask;
          
          // 任务完成后清除引用
          global['batchSyncCurrentTask'] = null;
          
          // 如果在等待过程中触发了停止命令，则终止循环
          if (!global['batchSyncRunning'] || global['batchSyncForceStop']) {
            console.log('同步过程中检测到停止命令，中断后续同步');
            break;
          }
          
          // 记录已完成的日期
          global['batchSyncCompletedDates'].push(dateString);
          
          // 只有成功同步后才增加进度
          global['batchSyncProgress']++;
        } catch (error) {
          // 记录错误
          global['batchSyncErrors'].push({
            date: dateString,
            error: error.message,
          });
          // 不增加进度计数，因为同步失败
          
          // 清除当前任务引用
          global['batchSyncCurrentTask'] = null;
          
          // 如果在出错处理过程中触发了停止命令，则终止循环
          if (!global['batchSyncRunning'] || global['batchSyncForceStop']) {
            console.log('错误处理过程中检测到停止命令，中断后续同步');
            break;
          }
        }
        
        // 检查是否需要停止
        if (!global['batchSyncRunning'] || global['batchSyncForceStop']) {
          break;
        }
        
        // 前进一天
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // 完成后重置状态
      global['batchSyncRunning'] = false;
      global['batchSyncForceStop'] = false;
      global['batchSyncCurrentTask'] = null;
    } catch (error) {
      global['batchSyncRunning'] = false;
      global['batchSyncForceStop'] = false;
      global['batchSyncCurrentTask'] = null;
      console.error('批量同步任务出错:', error);
    }
  }

  // 执行改进的批量同步 
  @Post('optimized-batch-sync')
  @ApiOperation({ summary: '使用优化后的批量同步方法' })
  @ApiResponse({ status: 200, description: '同步成功' })
  async optimizedBatchSync(@Body() data: { startDate: string; endDate: string; batchSize?: number }) {
    try {
      const { startDate, endDate, batchSize = 10 } = data;
      
      if (!startDate || !endDate) {
        throw new HttpException('开始日期和结束日期不能为空', HttpStatus.BAD_REQUEST);
      }
      
      // 异步执行批量同步
      this.dataSyncService.batchSyncCustomerData(startDate, endDate, batchSize)
        .then(() => {
          console.log(`批量同步完成，时间范围: ${startDate} 至 ${endDate}`);
        })
        .catch(error => {
          console.error(`批量同步失败: ${error.message}`);
        });
      
      return {
        success: true,
        message: `优化的批量同步任务已启动，从 ${startDate} 到 ${endDate}，批次大小: ${batchSize}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `启动优化的批量同步失败: ${error.message}`,
      };
    }
  }
  
  // 重试同步失败的数据
  @Post('retry-sync')
  @ApiOperation({ summary: '重试同步失败的数据' })
  @ApiResponse({ status: 200, description: '重试成功' })
  async retrySync(@Body() data: { reviewIds: string[] }) {
    try {
      const { reviewIds } = data;
      
      if (!reviewIds || !Array.isArray(reviewIds) || reviewIds.length === 0) {
        throw new HttpException('报告ID列表不能为空', HttpStatus.BAD_REQUEST);
      }
      
      // 异步执行重试同步
      this.dataSyncService.retrySyncFailedData(reviewIds)
        .then(() => {
          console.log(`重试同步完成，共处理 ${reviewIds.length} 条数据`);
        })
        .catch(error => {
          console.error(`重试同步失败: ${error.message}`);
        });
      
      return {
        success: true,
        message: `重试同步任务已启动，共 ${reviewIds.length} 条数据`,
      };
    } catch (error) {
      return {
        success: false,
        message: `启动重试同步失败: ${error.message}`,
      };
    }
  }
  
  // 同步单个客户数据
  @Post('sync-customer')
  @ApiOperation({ summary: '同步单个客户数据' })
  @ApiResponse({ status: 200, description: '同步成功' })
  async syncCustomer(@Body() data: { reviewId: string }) {
    try {
      const { reviewId } = data;
      
      if (!reviewId) {
        throw new HttpException('报告ID不能为空', HttpStatus.BAD_REQUEST);
      }
      
      await this.dataSyncService.syncCustomerDetailWithTransaction(reviewId);
      
      return {
        success: true,
        message: `客户数据同步成功，报告ID: ${reviewId}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `同步客户数据失败: ${error.message}`,
      };
    }
  }
} 