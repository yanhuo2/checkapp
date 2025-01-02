import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SummaryExam } from './entities/summary-exam.entity';

@Injectable()
export class SummaryExamService {
  constructor(
    @InjectRepository(SummaryExam)
    private readonly summaryExamRepository: Repository<SummaryExam>,
  ) {}

  async create(summaryExam: Partial<SummaryExam>): Promise<SummaryExam> {
    return this.summaryExamRepository.save(summaryExam);
  }

async findBySummaryAndExam(summaryID: string, examId: string): Promise<SummaryExam | null> {
  return this.summaryExamRepository.findOne({
    where: { summary: { summaryID }, exam: { examId } },
  });
  }
}
