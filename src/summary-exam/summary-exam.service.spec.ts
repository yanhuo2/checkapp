import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SummaryExamService } from './summary-exam.service';
import { SummaryExam } from './entities/summary-exam.entity';
import { SummaryEntity } from '../summary/entities/summary.entity';
import { Exam } from '../exam/entities/exam.entity';

describe('SummaryExamService', () => {
  let service: SummaryExamService;
  let repository: Repository<SummaryExam>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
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

    service = module.get<SummaryExamService>(SummaryExamService);
    repository = module.get<Repository<SummaryExam>>(
      getRepositoryToken(SummaryExam),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new summary exam', async () => {
      const summaryExam: Partial<SummaryExam> = {
        summary: {} as SummaryEntity,
        exam: {} as Exam,
      };

      jest
        .spyOn(repository, 'save')
        .mockResolvedValue(summaryExam as SummaryExam);

      expect(await service.create(summaryExam)).toEqual(summaryExam);
      expect(repository.save).toHaveBeenCalledWith(summaryExam);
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

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockSummaryExam);

      expect(await service.findBySummaryAndExam(summaryID, examId)).toEqual(
        mockSummaryExam,
      );
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { summary: { summaryID }, exam: { examId } },
      });
    });
  });
});
