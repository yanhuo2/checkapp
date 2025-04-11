import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinTypeService } from './checkin-type.service';
import { CheckinType } from './entities/checkin-type.entity';

describe('CheckinTypeService', () => {
  let service: CheckinTypeService;
  let repository: Repository<CheckinType>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckinTypeService,
        {
          provide: getRepositoryToken(CheckinType),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CheckinTypeService>(CheckinTypeService);
    repository = module.get<Repository<CheckinType>>(
      getRepositoryToken(CheckinType),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new checkin type', async () => {
      const createCheckinTypeDto: Partial<CheckinType> = { name: 'Walking' };
      const mockCheckinType: CheckinType = {
        id: 1,
        name: 'Walking',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'create').mockReturnValue(mockCheckinType);
      jest.spyOn(repository, 'save').mockResolvedValue(mockCheckinType);

      expect(await service.create(createCheckinTypeDto)).toBe(mockCheckinType);
      expect(repository.create).toHaveBeenCalledWith(createCheckinTypeDto);
      expect(repository.save).toHaveBeenCalledWith(mockCheckinType);
    });
  });

  describe('findAll', () => {
    it('should return an array of checkin types', async () => {
      const mockCheckinTypes: CheckinType[] = [
        { id: 1, name: 'Walking', checkinGoals: [], checkinRecords: [] },
        { id: 2, name: 'Running', checkinGoals: [], checkinRecords: [] },
      ];

      jest.spyOn(repository, 'find').mockResolvedValue(mockCheckinTypes);

      expect(await service.findAll()).toBe(mockCheckinTypes);
      expect(repository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single checkin type', async () => {
      const mockCheckinType: CheckinType = {
        id: 1,
        name: 'Walking',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockCheckinType);

      expect(await service.findOne(1)).toBe(mockCheckinType);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });

  describe('remove', () => {
    it('should remove a checkin type', async () => {
      jest
        .spyOn(repository, 'delete')
        .mockResolvedValue({ affected: 1, raw: [] });

      expect(await service.remove(1)).toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith(1);
    });
  });
});
