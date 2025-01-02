import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SummaryEntity } from './entities/summary.entity';

@Injectable()
export class SummaryService {
  constructor(
    @InjectRepository(SummaryEntity)
    private readonly summaryRepository: Repository<SummaryEntity>,
  ) {}

  async create(summary: Partial<SummaryEntity>): Promise<SummaryEntity> {
    return this.summaryRepository.save(summary);
  }

  async update(summaryID: string, summary: Partial<SummaryEntity>): Promise<SummaryEntity> {
    await this.summaryRepository.update({ summaryID }, summary);
    return this.summaryRepository.findOne({ where: { summaryID } });
  }

  async findByDiagnosisCode(diagnosisCode: string): Promise<SummaryEntity | null> {
    return this.summaryRepository.findOne({ where: { diagnosisCode } });
  }

  async findBySummaryID(summaryID: string): Promise<SummaryEntity | null> {
    return this.summaryRepository.findOne({ where: { summaryID } });
  }
}
