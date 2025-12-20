import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FollowupTaskRule } from "./entities/followup-task-rule.entity";
import { RuleExecutionLog } from "./entities/rule-execution-log.entity";
import { RuleVersion } from "./entities/rule-version.entity";
import { FollowupTask } from "../followup-task/entities/followup-task.entity";
import { FollowupTaskSource } from "../followup-task/entities/followup-task-source.entity";
import { FollowupTaskDict } from "../followup-task-dict/entities/followup-task-dict.entity";
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { Summary } from "../summary/entities/summary.entity";
import { RuleConfigService } from "./services/rule-config.service";
import { ScriptExecutorService } from "./services/script-executor.service";
import { DataLoaderService } from "./services/data-loader.service";
import { DeduplicationService } from "./services/deduplication.service";
import { RuleExecutorService } from "./services/rule-executor.service";
import { FollowupTaskRuleController } from "./followup-task-rule.controller";
import { FollowupTaskRuleViewController } from "./followup-task-rule-view.controller";
import { ScheduledTaskProcessor } from "./processors/scheduled-task.processor";
import { FollowupTaskDictModule } from "../followup-task-dict/followup-task-dict.module";

/**
 * 随访任务规则引擎模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      FollowupTaskRule,
      RuleExecutionLog,
      RuleVersion,
      FollowupTask,
      FollowupTaskSource,
      FollowupTaskDict,
      Order,
      Customer,
      Summary,
    ]),
    FollowupTaskDictModule,
  ],
  controllers: [FollowupTaskRuleController, FollowupTaskRuleViewController],
  providers: [
    RuleConfigService,
    ScriptExecutorService,
    DataLoaderService,
    DeduplicationService,
    RuleExecutorService,
    ScheduledTaskProcessor,
  ],
  exports: [
    RuleConfigService,
    ScriptExecutorService,
    DataLoaderService,
    DeduplicationService,
    RuleExecutorService,
    ScheduledTaskProcessor,
  ],
})
export class FollowupTaskRuleModule {}
