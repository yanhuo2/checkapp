import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ExamService } from './exam.service';
import { Exam } from './entities/exam.entity';

describe('ExamService', () => {
  let service: ExamService;
  let repository: Repository<Exam>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExamService,
        {
          provide: getRepositoryToken(Exam),
          useValue: {
            save: jest.fn(),
            update: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ExamService>(ExamService);
    repository = module.get<Repository<Exam>>(getRepositoryToken(Exam));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new exam', async () => {
      const exam = { examName: 'Test Exam' };
      jest.spyOn(repository, 'save').mockResolvedValue(exam as Exam);
      const result = await service.create(exam);
      expect(result).toEqual(exam);
    });
  });

  describe('update', () => {
    it('should update an existing exam', async () => {
      const examId = 1;
      const exam = { examName: 'Updated Exam' };
      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
      jest.spyOn(repository, 'findOne').mockResolvedValue(exam as Exam);
      const result = await service.update(examId, exam);
      expect(result).toEqual(exam);
    });
  });

  describe('findOne', () => {
    it('should find an exam by id', async () => {
      const examId = 1;
      const exam = { examId, examName: 'Test Exam' };
      jest.spyOn(repository, 'findOne').mockResolvedValue(exam as Exam);
      const result = await service.findOne(examId);
      expect(result).toEqual(exam);
    });
  });
});
