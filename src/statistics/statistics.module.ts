import { Module } from '@nestjs/common';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { CheckinStatisticsController } from './controllers/checkin-statistics.controller';
import { MobileStatisticsController } from './controllers/mobile-statistics.controller';
import { FollowupStatisticsController } from './controllers/followup-statistics.controller';
import { TaskCompletionController } from './controllers/task-completion.controller';
import { CallConnectionController } from './controllers/call-connection.controller';
import { FollowupQualityController } from './controllers/followup-quality.controller';
import { PerformanceComparisonController } from './controllers/performance-comparison.controller';
import { TimeTrendController } from './controllers/time-trend.controller';
import { ReexamStatisticsController } from './controllers/reexam-statistics.controller';
import { ReexamDetailController } from './controllers/reexam-detail.controller';
import { FollowupDetailController } from './controllers/followup-detail.controller';
import { AiRecheckRatioController } from './controllers/ai-recheck-ratio.controller';
import { CheckinStatisticsService } from './services/checkin-statistics.service';
import { CustomerServiceWorkloadService } from './services/customer-service-workload.service';
import { TaskCompletionService } from './services/task-completion.service';
import { CallConnectionService } from './services/call-connection.service';
import { FollowupQualityService } from './services/followup-quality.service';
import { PerformanceComparisonService } from './services/performance-comparison.service';
import { TimeTrendService } from './services/time-trend.service';
import { ReexamStatisticsService } from './services/reexam-statistics.service';
import { ReexamDetailService } from './services/reexam-detail.service';
import { FollowupDetailService } from './services/followup-detail.service';
import { AiRecheckRatioService } from './services/ai-recheck-ratio.service';
import { SystemConfigModule } from '../system-config/system-config.module';

@Module({
  imports: [SystemConfigModule],
  controllers: [
    StatisticsController,
    CheckinStatisticsController,
    MobileStatisticsController,
    FollowupStatisticsController,
    TaskCompletionController,
    CallConnectionController,
    FollowupQualityController,
    PerformanceComparisonController,
    TimeTrendController,
    ReexamStatisticsController,
    ReexamDetailController,
    FollowupDetailController,
    AiRecheckRatioController,
  ],
  providers: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
    CallConnectionService,
    FollowupQualityService,
    PerformanceComparisonService,
    TimeTrendService,
    ReexamStatisticsService,
    ReexamDetailService,
    FollowupDetailService,
    AiRecheckRatioService,
  ],
  exports: [
    StatisticsService,
    CheckinStatisticsService,
    CustomerServiceWorkloadService,
    TaskCompletionService,
    CallConnectionService,
    FollowupQualityService,
    PerformanceComparisonService,
    TimeTrendService,
    ReexamStatisticsService,
    ReexamDetailService,
    FollowupDetailService,
    AiRecheckRatioService,
  ],
})
export class StatisticsModule {}
