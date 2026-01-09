import { Module } from '@nestjs/common';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { CheckinStatisticsController } from './controllers/checkin-statistics.controller';
import { MobileStatisticsController } from './controllers/mobile-statistics.controller';
import { FollowupStatisticsController } from './controllers/followup-statistics.controller';
import { TaskCompletionController } from './controllers/task-completion.controller';
import { CallConnectionController } from './controllers/call-connection.controller';
import { CheckinStatisticsService } from './services/checkin-statistics.service';
import { CustomerServiceWorkloadService } from './services/customer-service-workload.service';
import { TaskCompletionService } from './services/task-completion.service';
import { CallConnectionService } from './services/call-connection.service';

@Module({
  controllers: [
    StatisticsController,
    CheckinStatisticsController,
    MobileStatisticsController,
    FollowupStatisticsController,
    TaskCompletionController,
    CallConnectionController,
  ],
  providers: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
    CallConnectionService,
  ],
  exports: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
    CallConnectionService,
  ],
})
export class StatisticsModule {}
