import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { SummaryExamService } from './summary-exam.service';
import { SummaryExam } from './entities/summary-exam.entity';

@Controller('summary-exam')
export class SummaryExamController {
  constructor(private readonly summaryExamService: SummaryExamService) {}

  @Post()
  async create(@Body() summaryExam: Partial<SummaryExam>): Promise<SummaryExam> {
    return this.summaryExamService.create(summaryExam);
  }

  @Get(':summaryID/:examId')
  async findBySummaryAndExam(@Param('summaryID') summaryID: string, @Param('examId') examId: string): Promise<SummaryExam | null> {
    return this.summaryExamService.findBySummaryAndExam(summaryID, examId);
  }
}
