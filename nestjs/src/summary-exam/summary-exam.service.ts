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
    const newSummaryExam = this.summaryExamRepository.create(summaryExam);
    return this.summaryExamRepository.save(newSummaryExam);
  }

  async findAll(): Promise<SummaryExam[]> {
    return this.summaryExamRepository.find();
  }

  findOne(summaryId: string, examId: string) {
    return this.summaryExamRepository.findOneBy({ summaryId, examId });
  }

  async update(
    summaryId: string,
    examId: string,
    summaryExam: Partial<SummaryExam>,
  ): Promise<SummaryExam> {
    await this.summaryExamRepository.update({ summaryId, examId }, summaryExam);
    return this.findOne(summaryId, examId);
  }

  async remove(summaryId: string, examId: string): Promise<void> {
    await this.summaryExamRepository.delete({ summaryId, examId });
  }
}
