import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { HealthSummaryController } from './health-summary.controller';
import { HealthSummaryService } from './health-summary.service';
import { CustomerHealthInfoController } from './customer-health-info.controller';
import { CustomerHealthInfoService } from './customer-health-info.service';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { SummaryAiDify } from '../order/entities/summary_aidify.entity';
import { SummaryRecheck } from '../summary/entities/summary_recheck.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CheckinRecord, CheckinGoal, Customer, Order, SummaryAiDify, SummaryRecheck]),
    HttpModule
  ],
  controllers: [HealthSummaryController, CustomerHealthInfoController],
  providers: [HealthSummaryService, CustomerHealthInfoService],
  exports: [HealthSummaryService, CustomerHealthInfoService],
})
export class HealthSummaryModule {}
