import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEntity } from '../data-sync/entities/customer.entity';
import { Customer } from '../customer/entities/customer.entity';
import { OrderEntity } from '../data-sync/entities/order.entity';
import { ReviewEntity } from '../data-sync/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';
import { CustomerPhoneEntity } from '../data-sync/entities/customer-phone.entity';
import { OrderReviewEntity } from '../data-sync/entities/order-review.entity';
import { PhysicalExamRecordEntity } from '../data-sync/entities/physical-exam-record.entity';
import { ExcelImportV2Controller } from './controllers/excel-import-v2.controller';
import { TemplateService } from './services/template.service';
import { ParserService } from './services/parser.service';
import { ValidatorService } from './services/validator.service';
import { ImportService } from './services/import.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomerEntity,
      Customer,
      OrderEntity,
      ReviewEntity,
      SummaryEntity,
      OrderSummaryEntity,
      CustomerPhoneEntity,
      OrderReviewEntity,
      PhysicalExamRecordEntity
    ]),
  ],
  controllers: [ExcelImportV2Controller],
  providers: [
    TemplateService,
    ParserService,
    ValidatorService,
    ImportService,
  ],
  exports: [
    TemplateService,
    ParserService,
    ValidatorService,
    ImportService,
  ],
})
export class ExcelImportV2Module {} 