import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { getQueueNames } from "../common/queue/queue.constants";
import { OrderSyncProcessor } from "./processors/order-sync.processor";
import { QueueConfigModule } from "../queue-config/queue-config.module";
import { SystemConfigModule } from "../system-config/system-config.module";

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
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
    }),
    BullModule.registerQueue({
      name: getQueueNames().HEALTH_RECORD_PROCESSING,
    }),
    QueueConfigModule,
    SystemConfigModule,
  ],
  providers: [OrderSyncProcessor],
  exports: [],
})
export class OrderSyncModule { }
