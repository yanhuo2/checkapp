import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { WorkflowController } from "./workflow.controller";
import { WorkflowService } from "./workflow.service";
import { SummaryAiDify } from "../order/entities/summary_aidify.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { AiScriptRecord } from "../ai-script/entities/ai-script-record.entity";
import { DifyModule } from "../dify/dify.module";
import { HealthRecordModule } from "../health-record/health-record.module";
import { OrderModule } from "../order/order.module";
import { AiScriptModule } from "../ai-script/ai-script.module";
import { ExamModule } from "../exam/exam.module";
import { FollowupTaskRuleModule } from "src/followup-task-rule/followup-task-rule.module";
import { FollowupTaskDictModule } from "src/followup-task-dict/followup-task-dict.module";
import { ReferralModule } from "../referral/referral.module";
import { ScriptPromptTemplateModule } from '../script-prompt-template/script-prompt-template.module';
import { AbnormalClassificationModule } from '../abnormal-classification/abnormal-classification.module';
import { SystemConfigModule } from '../system-config/system-config.module';

/**
 * 统一工作流模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([SummaryAiDify, SummaryRecheck, AiScriptRecord]),
    DifyModule,
    HealthRecordModule,
    ExamModule,
    ReferralModule,
    ScriptPromptTemplateModule,
    AbnormalClassificationModule,
    forwardRef(() => OrderModule),
    forwardRef(() => AiScriptModule),
    forwardRef(() => FollowupTaskRuleModule),
    forwardRef(() => FollowupTaskDictModule),
    SystemConfigModule,
  ],
  controllers: [WorkflowController],
  providers: [WorkflowService],
  exports: [WorkflowService],
})
export class WorkflowModule { }
