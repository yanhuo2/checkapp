import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthSummaryController } from './health-summary.controller';
import { HealthSummaryService } from './health-summary.service';
import { CustomerHealthInfoController } from './customer-health-info.controller';
import { CustomerHealthInfoService } from './customer-health-info.service';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinRecord, CheckinGoal, Customer])],
  controllers: [HealthSummaryController, CustomerHealthInfoController],
  providers: [HealthSummaryService, CustomerHealthInfoService],
  exports: [HealthSummaryService, CustomerHealthInfoService],
})
export class HealthSummaryModule {}
