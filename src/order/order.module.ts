import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Order } from './entities/order.entity';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { Customer, CustomerPhone } from '../customer/entities/customer.entity';
import { Advice } from '../advice/entities/advice.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { User } from '../user/entities/user.entity';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';
import { SummaryAiDify } from './entities/summary_aidify.entity';
import { SummaryRecheck } from '../summary/entities/summary_recheck.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderCustomPromptService } from './order-custom-prompt.service';
import { OrderCustomPromptController } from './order-custom-prompt.controller';

import { DifyModule } from '../dify/dify.module';
import { HealthRecordModule } from '../health-record/health-record.module';
import { AiScriptModule } from '../ai-script/ai-script.module';
import { ConfigModule } from '@nestjs/config';
import { getQueueNames } from '../common/queue/queue.constants';
import { HealthRecordProcessor } from './processors/health-record.processor';
import { QueueConfigModule } from '../queue-config/queue-config.module';
import { WorkflowModule } from '../workflow/workflow.module';
import { FollowupTaskRuleModule } from '../followup-task-rule/followup-task-rule.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order, 
      OrderCustomPrompt, 
      Customer, 
      CustomerPhone,
      Advice, 
      AdviceModuleEntity, 
      User, 
      HospitalSystemApi,
      SummaryAiDify,
      SummaryRecheck
    ]),
    BullModule.registerQueue({
      name: getQueueNames().HEALTH_RECORD_PROCESSING,
    }),
    BullModule.registerQueue({
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
    }),

    forwardRef(() => HealthRecordModule),
    forwardRef(() => AiScriptModule),
    DifyModule,
    ConfigModule,
    QueueConfigModule,
    WorkflowModule,
    FollowupTaskRuleModule,
  ],
  controllers: [OrderController, OrderCustomPromptController],
  providers: [OrderService, OrderCustomPromptService, HealthRecordProcessor],
  exports: [TypeOrmModule, OrderService],
})
export class OrderModule {}
