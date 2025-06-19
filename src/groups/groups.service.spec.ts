import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupsService } from './groups.service';
import { Groups } from './entities/groups.entity';

describe('GroupsService', () => {
  let service: GroupsService;
  let repository: Repository<Groups>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsService,
        {
          provide: getRepositoryToken(Groups),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOneBy: jest.fn().mockResolvedValue({}),
            save: jest.fn().mockResolvedValue({}),
            update: jest.fn().mockResolvedValue(undefined),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<GroupsService>(GroupsService);
    repository = module.get<Repository<Groups>>(getRepositoryToken(Groups));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of groups', async () => {
      const result: Group[] = [];
      jest.spyOn(repository, 'find').mockResolvedValue(result);
      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single group', async () => {
      const result: Groups = { id: 1, name: 'Test Group' };
      jest.spyOn(repository, 'findOneBy').mockResolvedValue(result);
      expect(await service.findOne(1)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new group', async () => {
      const result: Groups = { id: 1, name: 'Test Group' };
      jest.spyOn(repository, 'save').mockResolvedValue(result);
      expect(await service.create({ name: 'Test Group' })).toBe(result);
    });
  });

  describe('update', () => {
    it('should update a group', async () => {
      jest.spyOn(repository, 'update').mockResolvedValue(undefined);
      expect(
        await service.update(1, { name: 'Updated Group' }),
      ).toBeUndefined();
    });
  });

  describe('remove', () => {
    it('should remove a group', async () => {
      jest.spyOn(repository, 'delete').mockResolvedValue(undefined);
      expect(await service.remove(1)).toBeUndefined();
    });
  });
});
