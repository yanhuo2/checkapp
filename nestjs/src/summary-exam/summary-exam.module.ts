import { Module } from '@nestjs/common';
import { SummaryExamController } from './summary-exam.controller';
import { SummaryExamService } from './summary-exam.service';

@Module({
  controllers: [SummaryExamController],
  providers: [SummaryExamService]
})
export class SummaryExamModule {}
