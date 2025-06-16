import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SummaryService } from './summary.service';
import { SummaryEntity } from './entities/summary.entity';
import { SummaryExam } from '../summary-exam/entities/summary-exam.entity';

describe('SummaryService', () => {
  let service: SummaryService;
  let repository: Repository<SummaryEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SummaryService,
        {
          provide: getRepositoryToken(SummaryEntity),
          useValue: {
            save: jest.fn(),
            update: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<SummaryService>(SummaryService);
    repository = module.get<Repository<SummaryEntity>>(
      getRepositoryToken(SummaryEntity),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new summary', async () => {
      const summary: Partial<SummaryEntity> = {
        summaryID: '1',
        diagnosisCode: 'D001',
        diagnosisName: 'Test Diagnosis',
        summaryAdvise: 'Test Advise',
        consultAdvise: 'Consult Advise',
        summaryExams: [],
      };

      jest
        .spyOn(repository, 'save')
        .mockResolvedValue(summary as SummaryEntity);

      expect(await service.create(summary)).toEqual(summary);
      expect(repository.save).toHaveBeenCalledWith(summary);
    });
  });

  describe('update', () => {
    it('should update an existing summary', async () => {
      const summaryID = '1';
      const updatedSummary: Partial<SummaryEntity> = {
        diagnosisName: 'Updated Diagnosis',
        summaryAdvise: 'Updated Advise',
        consultAdvise: 'Updated Consult Advise',
        summaryExams: [],
      };

      const mockSummary: SummaryEntity = {
        summaryID,
        diagnosisCode: 'D001',
        diagnosisName: 'Updated Diagnosis',
        summaryAdvise: 'Updated Advise',
        consultAdvise: 'Updated Consult Advise',
        summaryExams: [],
      };

      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockSummary);

      expect(await service.update(summaryID, updatedSummary)).toEqual(
        mockSummary,
      );
      expect(repository.update).toHaveBeenCalledWith(
        { summaryID },
        updatedSummary,
      );
      expect(repository.findOne).toHaveBeenCalledWith({ where: { summaryID } });
    });
  });

  describe('findByDiagnosisCode', () => {
    it('should find a summary by diagnosis code', async () => {
      const diagnosisCode = 'D001';
      const mockSummary: SummaryEntity = {
        summaryID: '1',
        diagnosisCode,
        diagnosisName: 'Test Diagnosis',
        summaryAdvise: 'Test Advise',
        consultAdvise: 'Consult Advise',
        summaryExams: [],
      };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockSummary);

      expect(await service.findByDiagnosisCode(diagnosisCode)).toEqual(
        mockSummary,
      );
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { diagnosisCode },
      });
    });
  });

  describe('findBySummaryID', () => {
    it('should find a summary by summary ID', async () => {
      const summaryID = '1';
      const mockSummary: SummaryEntity = {
        summaryID,
        diagnosisCode: 'D001',
        diagnosisName: 'Test Diagnosis',
        summaryAdvise: 'Test Advise',
        consultAdvise: 'Consult Advise',
        summaryExams: [],
      };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockSummary);

      expect(await service.findBySummaryID(summaryID)).toEqual(mockSummary);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { summaryID } });
    });
  });
});
