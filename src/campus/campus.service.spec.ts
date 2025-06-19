import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CampusService } from './campus.service';
import { Campus } from './entities/campus.entity';

describe('CampusService', () => {
  let service: CampusService;
  let repository: Repository<Campus>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampusService,
        {
          provide: getRepositoryToken(Campus),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
            save: jest.fn().mockImplementation((entity) => entity),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<CampusService>(CampusService);
    repository = module.get<Repository<Campus>>(getRepositoryToken(Campus));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of campuses', async () => {
      const result = [];
      jest.spyOn(repository, 'find').mockResolvedValue(result);

      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a campus', async () => {
      const campus = new Campus();
      campus.id = 1;
      campus.name = 'Test Campus';

      jest.spyOn(repository, 'findOne').mockResolvedValue(campus);

      expect(await service.findOne(1)).toBe(campus);
    });
  });

  describe('create', () => {
    it('should create a new campus', async () => {
      const campus = new Campus();
      campus.name = 'New Campus';

      expect(await service.create(campus)).toBe(campus);
    });
  });

  describe('remove', () => {
    it('should remove a campus', async () => {
      await service.remove(1);
      expect(repository.delete).toHaveBeenCalledWith(1);
    });
  });
});
