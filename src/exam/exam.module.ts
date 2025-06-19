import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Exam } from './entities/exam.entity';
import { ExamDetails } from './entities/exam-details.entity';
import { OrderExam } from './entities/order-exam.entity';
import { ExamService } from './exam.service';
import { ExamController, ExamDetailsController, OrderExamController } from './exam.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Exam, ExamDetails, OrderExam])],
  providers: [ExamService],
  controllers: [ExamController, ExamDetailsController, OrderExamController],
  exports: [ExamService],
})
export class ExamModule {}
