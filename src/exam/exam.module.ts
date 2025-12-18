import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Exam } from './entities/exam.entity';
import { ExamDetails } from './entities/exam-details.entity';
import { OrderExam } from './entities/order-exam.entity';
import { ExamService } from './exam.service';
import { ExamController, ExamDetailsController, OrderExamController } from './exam.controller';
import { OrderModule } from '../order/order.module';
import { PhysicalExamModule } from '../physical-exam/physical-exam.module';
import { DifyModule } from '../dify/dify.module';
import { HealthRecordModule } from '../health-record/health-record.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Exam, ExamDetails, OrderExam]),
    forwardRef(() => OrderModule),
    PhysicalExamModule,
    DifyModule,
    forwardRef(() => HealthRecordModule),
  ],
  providers: [ExamService],
  controllers: [ExamController, ExamDetailsController, OrderExamController],
  exports: [ExamService],
})
export class ExamModule {}
