import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Summary } from './entities/summary.entity';

@Injectable()
export class SummaryService {
  constructor(
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>,
  ) {}

  async create(summary: Partial<Summary>): Promise<Summary> {
    const newSummary = this.summaryRepository.create(summary);
    return this.summaryRepository.save(newSummary);
  }

  async findAll(): Promise<Summary[]> {
    return this.summaryRepository.find();
  }

  async findOne(id: number): Promise<Summary | null> {
    return this.summaryRepository.findOneBy({ id });
  }

  async update(id: number, summary: Partial<Summary>): Promise<Summary> {
    await this.summaryRepository.update(id, summary);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.summaryRepository.delete(id);
  }
}
