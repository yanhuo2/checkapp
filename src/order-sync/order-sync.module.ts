import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { getQueueNames } from "../common/queue/queue.constants";
import { OrderSyncProcessor } from "./processors/order-sync.processor";
import { AbDetectionProcessor } from "./processors/ab-detection.processor";
import { QueueConfigModule } from "../queue-config/queue-config.module";
import { SystemConfigModule } from "../system-config/system-config.module";
import { WorkflowModule } from "../workflow/workflow.module";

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
    BullModule.registerQueue({
      name: getQueueNames().AB_DETECTION,
    }),
    QueueConfigModule,
    SystemConfigModule,
    WorkflowModule,
  ],
  providers: [OrderSyncProcessor, AbDetectionProcessor],
  exports: [],
})
export class OrderSyncModule { }
