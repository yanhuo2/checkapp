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
import { OrderSummaryEntity } from './entities/order-summary.entity';
import { MultiHospitalSyncService } from './multi-hospital-sync.service';
import { MultiHospitalSyncController } from './multi-hospital-sync.controller';
import { BatchSyncController } from './batch-sync.controller';
import { ConfigModule } from '@nestjs/config';
import { PhysicalExamRecordEntity } from './entities/physical-exam-record.entity';
import { CustomerPhoneEntity } from './entities/customer-phone.entity';
import { ExcelImportModule } from '../excel-import/excel-import.module';
import { CacheService } from './utils/cache.service';

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    ExcelImportModule,
    TypeOrmModule.forFeature([
      CustomerEntity,
      OrderEntity,
      ReviewEntity,
      SummaryEntity,
      OrderReviewEntity,
      OrderSummaryEntity,
      PhysicalExamRecordEntity,
      CustomerPhoneEntity,
    ]),
  ],
  controllers: [DataSyncController, MultiHospitalSyncController, BatchSyncController],
  providers: [DataSyncService, AuthService, MultiHospitalSyncService, CacheService],
  exports: [DataSyncService, MultiHospitalSyncService, CacheService],
})
export class DataSyncModule {}
