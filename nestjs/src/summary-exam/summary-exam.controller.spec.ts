import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SummaryExamController } from './summary-exam.controller';
import { SummaryExamService } from './summary-exam.service';
import { SummaryExam } from './entities/summary-exam.entity';
import { SummaryEntity } from '../summary/entities/summary.entity';
import { Exam } from '../exam/entities/exam.entity';

describe('SummaryExamController', () => {
  let controller: SummaryExamController;
  let service: SummaryExamService;
  let repository: Repository<SummaryExam>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SummaryExamController],
      providers: [
        SummaryExamService,
        {
          provide: getRepositoryToken(SummaryExam),
          useValue: {
            save: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<SummaryExamController>(SummaryExamController);
    service = module.get<SummaryExamService>(SummaryExamService);
    repository = module.get<Repository<SummaryExam>>(
      getRepositoryToken(SummaryExam),
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new summary exam', async () => {
      const summaryExam: Partial<SummaryExam> = {
        summary: {} as SummaryEntity,
        exam: {} as Exam,
      };

      jest
        .spyOn(service, 'create')
        .mockResolvedValue(summaryExam as SummaryExam);

      expect(await controller.create(summaryExam)).toEqual(summaryExam);
      expect(service.create).toHaveBeenCalledWith(summaryExam);
    });
  });

  describe('findBySummaryAndExam', () => {
    it('should find a summary exam by summaryID and examId', async () => {
      const summaryID = '1';
      const examId = '1';
      const mockSummaryExam: SummaryExam = {
        id: 1,
        summary: {} as SummaryEntity,
        exam: {} as Exam,
      };

      jest
        .spyOn(service, 'findBySummaryAndExam')
        .mockResolvedValue(mockSummaryExam);

      expect(await controller.findBySummaryAndExam(summaryID, examId)).toEqual(
        mockSummaryExam,
      );
      expect(service.findBySummaryAndExam).toHaveBeenCalledWith(
        summaryID,
        examId,
      );
    });
  });
});
