import { Module } from '@nestjs/common';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { CheckinStatisticsController } from './controllers/checkin-statistics.controller';
import { MobileStatisticsController } from './controllers/mobile-statistics.controller';
import { FollowupStatisticsController } from './controllers/followup-statistics.controller';
import { TaskCompletionController } from './controllers/task-completion.controller';
import { CheckinStatisticsService } from './services/checkin-statistics.service';
import { CustomerServiceWorkloadService } from './services/customer-service-workload.service';
import { TaskCompletionService } from './services/task-completion.service';

@Module({
  controllers: [
    StatisticsController,
    CheckinStatisticsController,
    MobileStatisticsController,
    FollowupStatisticsController,
    TaskCompletionController,
  ],
  providers: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
  ],
  exports: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
  ],
})
export class StatisticsModule {}
