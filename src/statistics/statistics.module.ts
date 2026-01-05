import { Module } from '@nestjs/common';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { CheckinStatisticsController } from './controllers/checkin-statistics.controller';
import { MobileStatisticsController } from './controllers/mobile-statistics.controller';
import { FollowupStatisticsController } from './controllers/followup-statistics.controller';
import { CheckinStatisticsService } from './services/checkin-statistics.service';

@Module({
  controllers: [
    StatisticsController,
    CheckinStatisticsController,
    MobileStatisticsController,
    FollowupStatisticsController,
  ],
  providers: [StatisticsService, CheckinStatisticsService],
  exports: [StatisticsService, CheckinStatisticsService],
})
export class StatisticsModule {}
