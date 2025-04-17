import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, UpdateResult, DeleteResult } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinGoalService } from './checkin-goal.service';

describe('CheckinGoalService', () => {
  let service: CheckinGoalService;
  let repository: Repository<CheckinGoal>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckinGoalService,
        {
          provide: getRepositoryToken(CheckinGoal),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<CheckinGoalService>(CheckinGoalService);
    repository = module.get<Repository<CheckinGoal>>(
      getRepositoryToken(CheckinGoal),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of checkin goals', async () => {
      const result: CheckinGoal[] = [];
      jest
        .spyOn(repository, 'find')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findByPhone', () => {
    it('should return an array of checkin goals for a given phone number', async () => {
      const phone = '1234567890';
      const result: CheckinGoal[] = [];
      jest
        .spyOn(repository, 'find')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.findByPhone(phone)).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single checkin goal', async () => {
      const id = 1;
      const result: CheckinGoal = {} as CheckinGoal;
      jest
        .spyOn(repository, 'findOne')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.findOne(id)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new checkin goal', async () => {
      const checkinGoal: CheckinGoal = {} as CheckinGoal;
      jest
        .spyOn(repository, 'save')
        .mockImplementation(() => Promise.resolve(checkinGoal));

      expect(await service.create(checkinGoal)).toBe(checkinGoal);
    });
  });

  describe('update', () => {
    it('should update a checkin goal', async () => {
      const id = 1;
      const checkinGoal: CheckinGoal = {} as CheckinGoal;
      const result: UpdateResult = {} as UpdateResult;
      jest
        .spyOn(repository, 'update')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.update(id, checkinGoal)).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove a checkin goal', async () => {
      const id = 1;
      const result: DeleteResult = {} as DeleteResult;
      jest
        .spyOn(repository, 'delete')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.remove(id)).toBe(result);
    });
  });
});
