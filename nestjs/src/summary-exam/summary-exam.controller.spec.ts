import { Test, TestingModule } from '@nestjs/testing';
import { SummaryExamController } from './summary-exam.controller';

describe('SummaryExamController', () => {
  let controller: SummaryExamController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SummaryExamController],
    }).compile();

    controller = module.get<SummaryExamController>(SummaryExamController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
