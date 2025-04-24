import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Summary } from './entities/summary.entity';
import { CreateSummaryDto } from './dto/create-summary.dto';

@Injectable()
export class SummaryService {
  constructor(
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>,
  ) {}

  async create(createSummaryDto: CreateSummaryDto): Promise<Summary> {
    const newSummary = this.summaryRepository.create(createSummaryDto);
    return this.summaryRepository.save(newSummary);
  }

  async findAll(): Promise<Summary[]> {
    return this.summaryRepository.find();
  }

  async findOne(summaryId: string): Promise<Summary | null> {
    return this.summaryRepository.findOneBy({ summaryId });
  }

  async update(
    summaryId: string,
    updateData: Partial<CreateSummaryDto>,
  ): Promise<Summary> {
    await this.summaryRepository.update({ summaryId }, updateData);
    return this.findOne(summaryId);
  }

  async remove(summaryId: string): Promise<void> {
    await this.summaryRepository.delete({ summaryId });
  }
}
