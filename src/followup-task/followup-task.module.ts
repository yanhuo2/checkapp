import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BullModule } from "@nestjs/bullmq";
import { FollowupTaskService } from "./followup-task.service";
import { FollowupTaskGeneratorService } from "./services/followup-task-generator.service";
import { SeriousReminderService } from "./services/serious-reminder.service";
import { YearlyReminderService } from "./services/yearly-reminder.service";
import { FollowupTaskController } from "./followup-task.controller";
import { FollowupTask } from "./entities/followup-task.entity";
import { FollowupTaskSource } from "./entities/followup-task-source.entity";
import { FollowupTaskGenerateLog } from "./entities/followup-task-generate-log.entity";
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { HospitalSystemApi } from "../hospital/entities/hospital-system-api.entity";
import { Summary } from "../summary/entities/summary.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { Review } from "../review/entities/review.entity";
import { ReviewSummary } from "../review-summary/entities/review-summary.entity";
import { OrderExam } from "../exam/entities/order-exam.entity";
import { FollowupTaskDictModule } from "../followup-task-dict/followup-task-dict.module";
import { FollowupTaskDict } from "../followup-task-dict/entities/followup-task-dict.entity";
import { getQueueNames } from "../common/queue/queue.constants";
import { FollowupTaskGenerationProcessor } from "./processors/followup-task-generation.processor";
import { QueueConfigModule } from "../queue-config/queue-config.module";
// Handlers
import { SeriousAbnormalFollowupHandler } from "./services/handlers/serious-abnormal-followup.handler";
import { VipFollowupHandler } from "./services/handlers/vip-followup.handler";
import { NormalFollowupHandler } from "./services/handlers/normal-followup.handler";
import { SystemConfigModule } from "src/system-config/system-config.module";
import { FollowupTaskRuleModule } from "../followup-task-rule/followup-task-rule.module";
import { FollowupRecordModule } from "../followup-record/followup-record.module";
// Repair
import { FollowupRepairService } from "./services/followup-repair.service";
import { FollowupRepairController } from "./controllers/followup-repair.controller";
import { FollowupRepairTask } from "./tasks/followup-repair.task";
import { WorkflowModule } from "../workflow/workflow.module";
import { ReviewScriptRegenerationTask } from "./tasks/review-script-regeneration.task";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FollowupTask,
      FollowupTaskSource,
      FollowupTaskDict,
      FollowupTaskGenerateLog,
      Order,
      Customer,
      HospitalSystemApi,
      Summary,
      SummaryRecheck,
      Review,
      ReviewSummary,
      OrderExam,
    ]),
    FollowupTaskDictModule,
    FollowupTaskRuleModule,
    FollowupRecordModule,
    BullModule.registerQueue({
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
    }),
    BullModule.registerQueue({
      name: getQueueNames().HEALTH_RECORD_PROCESSING,
    }),
    QueueConfigModule,
    SystemConfigModule,
    WorkflowModule,
  ],
  controllers: [FollowupTaskController, FollowupRepairController],
  providers: [
    // Services
    FollowupTaskService,
    FollowupTaskGeneratorService,
    SeriousReminderService,
    YearlyReminderService,
    FollowupRepairService,
    // Processor
    FollowupTaskGenerationProcessor,
    // Handlers（由FollowupTaskGeneratorService注入使用）
    SeriousAbnormalFollowupHandler,
    VipFollowupHandler,
    NormalFollowupHandler,
    // Tasks
    FollowupRepairTask,
    ReviewScriptRegenerationTask,
  ],
  exports: [
    FollowupTaskService,
    FollowupTaskGeneratorService,
    SeriousReminderService,
    YearlyReminderService,
  ],
})
export class FollowupTaskModule { }
