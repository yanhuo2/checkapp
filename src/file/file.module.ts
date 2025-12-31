import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { TelRecord } from "../tel-record/entities/tel-record.entity";
import { RecordFileHandler, ReviewFileHandler } from "./handlers";
import { ReviewEntity } from "../data-sync/entities/review.entity";
import { OrderReviewEntity } from "../data-sync/entities/order-review.entity";
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { HospitalSystemApi } from "../hospital/entities/hospital-system-api.entity";
import { ReviewBusinessService } from "./services/review-business.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TelRecord,
      ReviewEntity,
      OrderReviewEntity,
      Order,
      Customer,
      HospitalSystemApi,
    ]),
  ],
  controllers: [FileController],
  providers: [
    FileService,
    RecordFileHandler,
    ReviewFileHandler,
    ReviewBusinessService,
  ],
  exports: [FileService],
})
export class FileModule {}
