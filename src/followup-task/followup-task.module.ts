import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BullModule } from "@nestjs/bullmq";
import { FollowupTaskService } from "./followup-task.service";
import { FollowupTaskGeneratorService } from "./services/followup-task-generator.service";
import { FollowupTaskCommonService } from "./services/followup-task-common.service";
import { FollowupTaskController } from "./followup-task.controller";
import { FollowupTask } from "./entities/followup-task.entity";
import { FollowupTaskGenerateLog } from "./entities/followup-task-generate-log.entity";
import { Order } from "../order/entities/order.entity";
import { HospitalSystemApi } from "../hospital/entities/hospital-system-api.entity";
import { OrderSummary } from "../summary/entities/order-summary.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { Summary } from "../summary/entities/summary.entity";
import { SummaryAiDify } from "../order/entities/summary_aidify.entity";
import { OrderHashMapping } from "../order/entities/order_hash_mapping.entity";
import { FollowupTaskDictModule } from "../followup-task-dict/followup-task-dict.module";
import { FollowupTaskDict } from "../followup-task-dict/entities/followup-task-dict.entity";
import { getQueueNames } from "../common/queue/queue.constants";
import { RecheckFollowupTaskProcessor } from "./processors/recheck-followup-task-generation.processor";
import { FollowupTaskGenerationProcessor } from "./processors/followup-task-generation.processor";
import { RecheckFollowupTaskService } from "./services/recheck-followup-task-generator.service";
import { QueueConfigModule } from "../queue-config/queue-config.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FollowupTask,
      FollowupTaskDict,
      FollowupTaskGenerateLog,
      Order,
      HospitalSystemApi,
      OrderSummary,
      SummaryRecheck,
      Summary,
      SummaryAiDify,
      OrderHashMapping,
    ]),
    FollowupTaskDictModule,
    BullModule.registerQueue({
      name: getQueueNames().RECHECK_FOLLOWUP_TASK,
    }),
    BullModule.registerQueue({
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
    }),
    QueueConfigModule,
  ],
  controllers: [FollowupTaskController],
  providers: [
    FollowupTaskService,
    FollowupTaskCommonService,
    FollowupTaskGeneratorService,
    RecheckFollowupTaskService,
    RecheckFollowupTaskProcessor,
    FollowupTaskGenerationProcessor,
  ],
  exports: [FollowupTaskService],
})
export class FollowupTaskModule {}
