import { Module } from '@nestjs/common';
import { DataSyncService } from './data-sync.service';
import { DataSyncController } from './data-sync.controller';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { CustomerEntity } from './entities/customer.entity';
import { OrderEntity } from './entities/order.entity';
import { ReviewEntity } from './entities/review.entity';
import { SummaryEntity } from './entities/summary.entity';
import { ExamEntity } from './entities/exam.entity';
import { SummaryExamEntity } from './entities/summary-exam.entity';
import { OrderReviewEntity } from './entities/order-review.entity';
import { OrderSummaryEntity } from './entities/order-summary.entity';
import { ReviewSummaryEntity } from './entities/review-summary.entity';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([
      CustomerEntity,
      OrderEntity,
      ReviewEntity,
      SummaryEntity,
      ExamEntity,
      SummaryExamEntity,
      OrderReviewEntity,
      OrderSummaryEntity,
      ReviewSummaryEntity,
    ]),
  ],
  controllers: [DataSyncController],
  providers: [DataSyncService, AuthService],
  exports: [DataSyncService],
})
export class DataSyncModule {} 