import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Position } from './entities/position.entity';
import { PositionService } from './position.service';

describe('PositionService', () => {
  let service: PositionService;
  let repository: Repository<Position>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PositionService,
        {
          provide: getRepositoryToken(Position),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue({}),
            delete: jest.fn().mockResolvedValue({}),
            create: jest.fn().mockResolvedValue({}),
            save: jest.fn().mockResolvedValue({}),
            update: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    }).compile();

    service = module.get<PositionService>(PositionService);
    repository = module.get<Repository<Position>>(getRepositoryToken(Position));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of positions', async () => {
      const result = [{ id: 1, name: 'System Administrator' }];
      jest.spyOn(repository, 'find').mockResolvedValue(result);
      expect(await service.findAll()).toEqual(result);
    });
  });

  describe('findOne', () => {
    it('should return a single position', async () => {
      const result = { id: 1, name: 'System Administrator' };
      jest.spyOn(repository, 'findOne').mockResolvedValue(result);
      expect(await service.findOne(1)).toEqual(result);
    });
  });

  describe('remove', () => {
    it('should remove a position', async () => {
      const result = {};
      jest
        .spyOn(repository, 'delete')
        .mockResolvedValue({ affected: 1, raw: [] });
      expect(await service.remove(1)).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should create a new position', async () => {
      const result = { id: 1, name: 'System Administrator' };
      jest
        .spyOn(repository, 'create')
        .mockImplementation((dto) => ({ id: 1, name: dto.name }));
      jest.spyOn(repository, 'save').mockResolvedValue(result);
      expect(await service.create({ name: 'System Administrator' })).toEqual(
        result,
      );
    });
  });

  describe('update', () => {
    it('should update a position', async () => {
      const result = { id: 1, name: 'System Administrator' };
      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
      jest.spyOn(repository, 'findOne').mockResolvedValue(result);
      expect(await service.update(1, { name: 'System Administrator' })).toEqual(
        result,
      );
    });
  });
});
