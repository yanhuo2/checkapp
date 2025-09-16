import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { getQueueNames } from '../common/queue/queue.constants';
import { OrderSyncProcessor } from './order-sync.processor';

/**
 * 订单同步模块
 * 处理订单同步相关的队列任务
 */
@Module({
  imports: [
    BullModule.registerQueue({
      name: getQueueNames().ORDER_SYNC,
    }),
    BullModule.registerQueue({
      name: getQueueNames().HEALTH_RECORD_PROCESSING,
    }),
    BullModule.registerQueue({
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
    }),
  ],
  providers: [
    OrderSyncProcessor,
  ],
  exports: [
  ],
})
export class OrderSyncModule {}
