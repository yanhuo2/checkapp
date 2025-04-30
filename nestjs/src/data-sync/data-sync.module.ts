import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { DataSyncService } from './data-sync.service';
import { DataSyncController } from './data-sync.controller';
import { CustomerEntity } from './entities/customer.entity';
import { OrderEntity } from './entities/order.entity';
import { ReviewEntity } from './entities/review.entity';
import { SummaryEntity } from './entities/summary.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { ReviewSummaryEntity } from './entities/review-summary.entity';
import { OrderSummaryEntity } from './entities/order-summary.entity';
import { MultiHospitalSyncService } from './multi-hospital-sync.service';
import { MultiHospitalSyncController } from './multi-hospital-sync.controller';
import { BatchSyncController } from './batch-sync.controller';
import { ConfigModule } from '@nestjs/config';
import { PhysicalExamRecordEntity } from './entities/physical-exam-record.entity';
import { CustomerPhoneEntity } from './entities/customer-phone.entity';

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    TypeOrmModule.forFeature([
      CustomerEntity,
      OrderEntity,
      ReviewEntity,
      SummaryEntity,
      OrderReviewEntity,
      ReviewSummaryEntity,
      OrderSummaryEntity,
      PhysicalExamRecordEntity,
      CustomerPhoneEntity,
    ]),
  ],
  controllers: [DataSyncController, MultiHospitalSyncController, BatchSyncController],
  providers: [DataSyncService, AuthService, MultiHospitalSyncService],
  exports: [DataSyncService, MultiHospitalSyncService],
})
export class DataSyncModule {}
