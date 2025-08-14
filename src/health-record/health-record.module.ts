import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthRecordController } from './health-record.controller';
import { HealthRecordService } from './health-record.service';
import { Customer } from '../customer/entities/customer.entity';
import { CustomerMedicalHistory } from '../medical-history/entities/medical-history.entity';
import { CustomerMedication } from '../medication/entities/medication.entity';
import { CustomerLifestyleDetail } from '../lifestyle/entities/lifestyle.entity';
import { PhysicalExamRecordEntity } from '../data-sync/entities/physical-exam-record.entity';
import { Exam } from '../exam/entities/exam.entity';
import { ExamDetails } from '../exam/entities/exam-details.entity';
import { SurveyResponse } from '../survey-response/entities/survey-response.entity';
import { Dictionary } from '../dictionary/entities/dictionary.entity';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Customer,
      CustomerMedicalHistory,
      CustomerMedication,
      CustomerLifestyleDetail,
      PhysicalExamRecordEntity,
      Exam,
      ExamDetails,
      SurveyResponse,
      Dictionary,
    ]),
    forwardRef(() => OrderModule),
  ],
  controllers: [HealthRecordController],
  providers: [HealthRecordService],
  exports: [HealthRecordService],
})
export class HealthRecordModule {} 