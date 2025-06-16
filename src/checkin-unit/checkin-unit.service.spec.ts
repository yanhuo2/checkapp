import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinUnitService } from './checkin-unit.service';
import { CheckinUnit } from './entities/checkin-unit.entity';

describe('CheckinUnitService', () => {
  let service: CheckinUnitService;
  let repository: Repository<CheckinUnit>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckinUnitService,
        {
          provide: getRepositoryToken(CheckinUnit),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOneBy: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CheckinUnitService>(CheckinUnitService);
    repository = module.get<Repository<CheckinUnit>>(
      getRepositoryToken(CheckinUnit),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create a new checkin unit', async () => {
      const createCheckinUnitDto = { name: '步数' };
      const expectedResult = {
        id: 1,
        name: '步数',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'create').mockReturnValue(expectedResult);
      jest.spyOn(repository, 'save').mockResolvedValue(expectedResult);

      const result = await service.create(createCheckinUnitDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAll', () => {
    it('should return an array of checkin units', async () => {
      const expectedResult = [
        {
          id: 1,
          name: '步数',
          checkinGoals: [],
          checkinRecords: [],
        },
        {
          id: 2,
          name: '公里',
          checkinGoals: [],
          checkinRecords: [],
        },
      ];

      jest.spyOn(repository, 'find').mockResolvedValue(expectedResult);

      const result = await service.findAll();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a single checkin unit', async () => {
      const expectedResult = {
        id: 1,
        name: '步数',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'findOneBy').mockResolvedValue(expectedResult);

      const result = await service.findOne(1);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should update a checkin unit', async () => {
      const updateCheckinUnitDto = { name: '新的名称' };
      const expectedResult = {
        id: 1,
        name: '新的名称',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'findOneBy').mockResolvedValue(expectedResult);
      jest.spyOn(repository, 'save').mockResolvedValue(expectedResult);

      const result = await service.update(1, updateCheckinUnitDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should remove a checkin unit', async () => {
      const expectedResult = {
        id: 1,
        name: '步数',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(repository, 'findOneBy').mockResolvedValue(expectedResult);
      jest.spyOn(repository, 'remove').mockResolvedValue(undefined);

      await service.remove(1);
      expect(repository.remove).toHaveBeenCalledWith(expectedResult);
    });
  });
});
