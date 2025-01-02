import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceTypeService } from './advice-type.service';
import { AdviceTypeEntity } from './entities/advice-type.entity';

describe('AdviceTypeService', () => {
  let service: AdviceTypeService;
  let repository: Repository<AdviceTypeEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdviceTypeService,
        {
          provide: getRepositoryToken(AdviceTypeEntity),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({}),
            create: jest.fn().mockReturnValue({}),
            save: jest.fn().mockResolvedValue({}),
            update: jest.fn().mockResolvedValue({}),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<AdviceTypeService>(AdviceTypeService);
    repository = module.get<Repository<AdviceTypeEntity>>(getRepositoryToken(AdviceTypeEntity));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of advice types', async () => {
      const result: AdviceTypeEntity[] = [{ id: 1, name: 'Test Advice Type' }];
      jest.spyOn(repository, 'find').mockResolvedValue(result);
      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice type', async () => {
      const result: AdviceTypeEntity = { id: 1, name: 'Test Advice Type' };
      jest.spyOn(repository, 'findOne').mockResolvedValue(result);
      expect(await service.findOne(1)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice type', async () => {
      const createDto = { name: 'New Advice Type' };
      const result: AdviceTypeEntity = { id: 1, name: 'New Advice Type' };
      jest.spyOn(repository, 'create').mockReturnValue(result);
      jest.spyOn(repository, 'save').mockResolvedValue(result);
      expect(await service.create(createDto)).toBe(result);
    });
  });

  describe('update', () => {
    it('should update an existing advice type', async () => {
      const updateDto = { name: 'Updated Advice Type' };
      const result: AdviceTypeEntity = { id: 1, name: 'Updated Advice Type' };
      jest.spyOn(repository, 'update').mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
      jest.spyOn(repository, 'findOne').mockResolvedValue(result);
      expect(await service.update(1, updateDto)).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove an advice type', async () => {
      jest.spyOn(repository, 'delete').mockResolvedValue(undefined);
      expect(await service.remove(1)).toBeUndefined();
    });
  });
});
