import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE_NAMES, JOB_TYPES } from '../common/queue/queue.constants';
import { OrderSyncJobData } from './order-sync.types';

/**
 * 订单同步服务
 * 提供订单同步队列管理功能
 */
@Injectable()
export class OrderSyncService {
  private readonly logger = new Logger(OrderSyncService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.ORDER_SYNC)
    private readonly orderSyncQueue: Queue,
  ) {}

  /**
   * 添加订单同步任务到队列
   * @param data 订单同步数据
   * @param delay 延迟时间（毫秒）
   * @returns 任务ID
   */
  async addSyncJob(data: OrderSyncJobData, delay: number = 0): Promise<string> {
    try {
      const job = await this.orderSyncQueue.add(
        JOB_TYPES.SYNC_ORDER_DATA,
        data,
        {
          delay,
          removeOnComplete: 10,
          removeOnFail: 50,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      );

      this.logger.log(`📥 [订单同步] 已添加同步任务到队列: ${data.orders.length}个订单 (API_ID: ${data.api_id || 'N/A'}) [任务ID: ${job.id}]`);
      
      return job.id;
    } catch (error) {
      this.logger.error(`❌ [订单同步] 添加同步任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取队列状态信息
   */
  async getQueueStatus() {
    try {
      const waiting = await this.orderSyncQueue.getWaiting();
      const active = await this.orderSyncQueue.getActive();
      const completed = await this.orderSyncQueue.getCompleted();
      const failed = await this.orderSyncQueue.getFailed();

      return {
        name: QUEUE_NAMES.ORDER_SYNC,
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
        total: waiting.length + active.length + completed.length + failed.length,
      };
    } catch (error) {
      this.logger.error(`❌ [订单同步] 获取队列状态失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 清空队列中的所有任务
   */
  async clearQueue(): Promise<void> {
    try {
      await this.orderSyncQueue.obliterate({ force: true });
      this.logger.log(`🧹 [订单同步] 队列已清空`);
    } catch (error) {
      this.logger.error(`❌ [订单同步] 清空队列失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 暂停队列处理
   */
  async pauseQueue(): Promise<void> {
    try {
      await this.orderSyncQueue.pause();
      this.logger.log(`⏸️  [订单同步] 队列已暂停`);
    } catch (error) {
      this.logger.error(`❌ [订单同步] 暂停队列失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 恢复队列处理
   */
  async resumeQueue(): Promise<void> {
    try {
      await this.orderSyncQueue.resume();
      this.logger.log(`▶️  [订单同步] 队列已恢复`);
    } catch (error) {
      this.logger.error(`❌ [订单同步] 恢复队列失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}
