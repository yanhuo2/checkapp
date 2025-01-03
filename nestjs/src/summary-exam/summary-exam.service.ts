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

  async findOne(id: number): Promise<SummaryExam | null> {
    return this.summaryExamRepository.findOneBy({ id });
  }

  async update(id: number, summaryExam: Partial<SummaryExam>): Promise<SummaryExam> {
    await this.summaryExamRepository.update(id, summaryExam);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.summaryExamRepository.delete(id);
  }
}
