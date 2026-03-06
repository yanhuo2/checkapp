import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { Order } from './entities/order.entity';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { PendingPdfUpload } from '../file/entities/pending-pdf-upload.entity';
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
import { PdfToOrderService } from './services/pdf-to-order.service';

import { DifyModule } from '../dify/dify.module';
import { HealthRecordModule } from '../health-record/health-record.module';
import { AiScriptModule } from '../ai-script/ai-script.module';
import { SystemConfigModule } from '../system-config/system-config.module';
import { ConfigModule } from '@nestjs/config';
import { getQueueNames, QUEUE_CONFIG } from '../common/queue/queue.constants';
import { HealthRecordProcessor } from './processors/health-record.processor';
import { QueueConfigModule } from '../queue-config/queue-config.module';
import { WorkflowModule } from '../workflow/workflow.module';
import { FollowupTaskRuleModule } from '../followup-task-rule/followup-task-rule.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order, 
      OrderCustomPrompt,
      PendingPdfUpload,
      Customer, 
      CustomerPhone,
      Advice, 
      AdviceModuleEntity, 
      User, 
      HospitalSystemApi,
      SummaryAiDify,
      SummaryRecheck,
    ]),
    BullModule.registerQueue({
      name: getQueueNames().HEALTH_RECORD_PROCESSING,
      defaultJobOptions: {
        // attempts 表示总执行次数（首次 + 重试次数）
        // PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS = 1 表示重试1次，所以总共执行2次
        attempts: QUEUE_CONFIG.PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS + 1,
        backoff: {
          type: 'exponential',
          delay: QUEUE_CONFIG.RETRY_DELAY,
        },
        removeOnComplete: 10,
        removeOnFail: 50,
      },
    }),
    BullModule.registerQueue({
      name: getQueueNames().FOLLOWUP_TASK_GENERATION,
      defaultJobOptions: {
        // GENERATE_FOLLOWUP_TASK_ATTEMPTS = 0 表示不重试，所以总共执行1次
        attempts: QUEUE_CONFIG.GENERATE_FOLLOWUP_TASK_ATTEMPTS + 1,
        backoff: {
          type: 'exponential',
          delay: QUEUE_CONFIG.RETRY_DELAY,
        },
        removeOnComplete: 10,
        removeOnFail: 50,
      },
    }),

    forwardRef(() => HealthRecordModule),
    forwardRef(() => AiScriptModule),
    DifyModule,
    SystemConfigModule,
    ConfigModule,
    QueueConfigModule,
    WorkflowModule,
    FollowupTaskRuleModule,
  ],
  controllers: [OrderController, OrderCustomPromptController],
  providers: [OrderService, OrderCustomPromptService, HealthRecordProcessor, PdfToOrderService],
  exports: [TypeOrmModule, OrderService, PdfToOrderService],
})
export class OrderModule {}
