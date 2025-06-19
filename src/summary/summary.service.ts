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

  async findOne(id: number): Promise<Summary | null> {
    return this.summaryRepository.findOneBy({ ID: id });
  }

  async update(
    id: number,
    updateData: Partial<CreateSummaryDto>,
  ): Promise<Summary> {
    await this.summaryRepository.update({ ID: id }, updateData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.summaryRepository.delete({ ID: id });
  }
}
