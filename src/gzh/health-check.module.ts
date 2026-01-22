import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HttpModule } from "@nestjs/axios";
import { HealthCheckController } from "./health-check.controller";
import { HealthCheckService } from "./health-check.service";

// 导入所有需要的实体
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { CustomerPhoneEntity } from "../data-sync/entities/customer-phone.entity";
import { ExamEntity } from "../data-sync/entities/exam.entity";
import { ExamDetails } from "../exam/entities/exam-details.entity";
import { SummaryEntity } from "../data-sync/entities/summary.entity";
import { ReviewEntity } from "../data-sync/entities/review.entity";
import { OrderReviewEntity } from "../data-sync/entities/order-review.entity";
import { OrderSummaryEntity } from "../data-sync/entities/order-summary.entity";
import { SummaryExamEntity } from "../data-sync/entities/summary-exam.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { OrderExam } from "src/exam/entities/order-exam.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      Customer,
      CustomerPhoneEntity,
      ExamEntity,
      ExamDetails,
      SummaryEntity,
      ReviewEntity,
      OrderReviewEntity,
      OrderSummaryEntity,
      SummaryExamEntity,
      SummaryRecheck,
      OrderExam,
    ]),
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 5,
    }),
  ],
  controllers: [HealthCheckController],
  providers: [HealthCheckService],
  exports: [HealthCheckService],
})
export class HealthCheckModule {}
