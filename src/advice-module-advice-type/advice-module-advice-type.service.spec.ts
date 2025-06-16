import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceModuleAdviceTypeService } from './advice-module-advice-type.service';
import { AdviceModuleAdviceType } from './entities/advice-module-advice-type.entity';

describe('AdviceModuleAdviceTypeService', () => {
  let service: AdviceModuleAdviceTypeService;
  let repository: Repository<AdviceModuleAdviceType>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdviceModuleAdviceTypeService,
        {
          provide: getRepositoryToken(AdviceModuleAdviceType),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AdviceModuleAdviceTypeService>(
      AdviceModuleAdviceTypeService,
    );
    repository = module.get<Repository<AdviceModuleAdviceType>>(
      getRepositoryToken(AdviceModuleAdviceType),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should call repository.find', async () => {
      await service.findAll();
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findByAdviceModuleId', () => {
    it('should call repository.find with correct params', async () => {
      const adviceModuleId = 1;
      await service.findByAdviceModuleId(adviceModuleId);
      expect(repository.find).toHaveBeenCalledWith({
        where: { adviceModuleId },
      });
    });
  });

  describe('create', () => {
    it('should call repository.create and repository.save', async () => {
      const adviceModuleId = 1;
      const adviceTypeId = 2;
      await service.create(adviceModuleId, adviceTypeId);
      expect(repository.create).toHaveBeenCalledWith({
        adviceModuleId,
        adviceTypeId,
      });
      expect(repository.save).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should call repository.findOne with correct params', async () => {
      const adviceModuleId = 1;
      const adviceTypeId = 2;
      await service.findOne(adviceModuleId, adviceTypeId);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { adviceModuleId, adviceTypeId },
      });
    });
  });

  describe('update', () => {
    it('should call repository.update and repository.findOne', async () => {
      const adviceModuleId = 1;
      const adviceTypeId = 2;
      const newAdviceTypeId = 3;
      await service.update(adviceModuleId, adviceTypeId, newAdviceTypeId);
      expect(repository.update).toHaveBeenCalledWith(
        { adviceModuleId, adviceTypeId },
        { adviceTypeId: newAdviceTypeId },
      );
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { adviceModuleId, adviceTypeId: newAdviceTypeId },
      });
    });
  });

  describe('remove', () => {
    it('should call repository.delete', async () => {
      const adviceModuleId = 1;
      const adviceTypeId = 2;
      await service.remove(adviceModuleId, adviceTypeId);
      expect(repository.delete).toHaveBeenCalledWith({
        adviceModuleId,
        adviceTypeId,
      });
    });
  });
});
