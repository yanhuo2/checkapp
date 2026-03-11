import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { TelRecord } from "../tel-record/entities/tel-record.entity";
import {
  RecordFileHandler,
  ReviewFileHandler,
  BatchPdfHandler,
} from "./handlers";
import { ReviewEntity } from "../data-sync/entities/review.entity";
import { OrderReviewEntity } from "../data-sync/entities/order-review.entity";
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { HospitalSystemApi } from "../hospital/entities/hospital-system-api.entity";
import { ReviewBusinessService } from "./services/review-business.service";
import { PdfParserService } from "./services/pdf-parser.service";
import { PendingPdfUpload } from "./entities/pending-pdf-upload.entity";
import { PendingPdfService } from "./services/pending-pdf.service";
import { PendingPdfProcessorService } from "./services/pending-pdf-processor.service";
import { OrderModule } from "../order/order.module";
import { PdfDifyProcessorService } from "./services/pdf-dify-processor.service";
import { DifyModule } from "../dify/dify.module";
import { SystemConfigModule } from "../system-config/system-config.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TelRecord,
      ReviewEntity,
      OrderReviewEntity,
      Order,
      Customer,
      HospitalSystemApi,
      PendingPdfUpload,
    ]),
    forwardRef(() => OrderModule),
    DifyModule,
    SystemConfigModule,
  ],
  controllers: [FileController],
  providers: [
    // 基础服务（无依赖或依赖外部模块）
    ReviewBusinessService,
    PdfParserService,
    PendingPdfService,
    PdfDifyProcessorService,

    // 文件处理器（依赖基础服务和实体）
    RecordFileHandler,
    ReviewFileHandler,

    // FileService（依赖文件处理器）
    FileService,

    // 批量处理器（依赖PdfParserService和FileService）
    BatchPdfHandler,

    // 待处理PDF处理器（依赖PendingPdfService和FileService）
    PendingPdfProcessorService,
  ],
  exports: [FileService, PendingPdfProcessorService, PdfDifyProcessorService],
})
export class FileModule {}
