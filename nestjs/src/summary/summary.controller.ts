import { Controller, Post, Put, Get, Param, Body } from '@nestjs/common';
import { SummaryService } from './summary.service';
import { SummaryEntity } from './entities/summary.entity';

@Controller('summary')
export class SummaryController {
  constructor(private readonly summaryService: SummaryService) {}

  @Post()
  async create(@Body() summary: Partial<SummaryEntity>): Promise<SummaryEntity> {
    return this.summaryService.create(summary);
  }

  @Put(':summaryID')
  async update(
    @Param('summaryID') summaryID: string,
    @Body() summary: Partial<SummaryEntity>,
  ): Promise<SummaryEntity> {
    return this.summaryService.update(summaryID, summary);
  }

  @Get('diagnosis/:diagnosisCode')
  async findByDiagnosisCode(
    @Param('diagnosisCode') diagnosisCode: string,
  ): Promise<SummaryEntity | null> {
    return this.summaryService.findByDiagnosisCode(diagnosisCode);
  }

  @Get(':summaryID')
  async findBySummaryID(
    @Param('summaryID') summaryID: string,
  ): Promise<SummaryEntity | null> {
    return this.summaryService.findBySummaryID(summaryID);
  }
}
