import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SummaryExamService } from './summary-exam.service';
import { SummaryExamController } from './summary-exam.controller';
import { SummaryExam } from './entities/summary-exam.entity';
import { Summary } from '../summary/entities/summary.entity';
import { Exam } from '../exam/entities/exam.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SummaryExam, Summary, Exam])],
  providers: [SummaryExamService],
  controllers: [SummaryExamController],
  exports: [SummaryExamService],
})
export class SummaryExamModule {}
