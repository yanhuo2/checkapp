import { Test, TestingModule } from '@nestjs/testing';
import { SummaryExamService } from './summary-exam.service';

describe('SummaryExamService', () => {
  let service: SummaryExamService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SummaryExamService],
    }).compile();

    service = module.get<SummaryExamService>(SummaryExamService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
