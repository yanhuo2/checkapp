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

  findOne(summaryID: number, examId: number) {
    return this.summaryExamRepository.findOneBy({ summaryID, examId });
  }

  async update(
    summaryID: number,
    examId: number,
    summaryExam: Partial<SummaryExam>,
  ): Promise<SummaryExam> {
    await this.summaryExamRepository.update({ summaryID, examId }, summaryExam);
    return this.findOne(summaryID, examId);
  }

  async remove(summaryID: number, examId: number): Promise<void> {
    await this.summaryExamRepository.delete({ summaryID, examId });
  }
}
