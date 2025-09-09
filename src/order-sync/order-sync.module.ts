import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QUEUE_NAMES } from '../common/queue/queue.constants';
import { OrderSyncService } from './order-sync.service';
import { OrderSyncProcessor } from './order-sync.processor';

/**
 * 订单同步模块
 * 处理订单同步相关的队列任务
 */
@Module({
  imports: [
    BullModule.registerQueue({
      name: QUEUE_NAMES.ORDER_SYNC,
    }),
  ],
  providers: [
    OrderSyncService,
    OrderSyncProcessor,
  ],
  exports: [
    OrderSyncService,
  ],
})
export class OrderSyncModule {}
