import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DepartmentService } from './department.service';
import { Department } from './entities/department.entity';

describe('DepartmentService', () => {
  let service: DepartmentService;
  let repository: Repository<Department>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DepartmentService,
        {
          provide: getRepositoryToken(Department),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOneBy: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DepartmentService>(DepartmentService);
    repository = module.get<Repository<Department>>(
      getRepositoryToken(Department),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new department', async () => {
      const departmentData = { name: 'Test Department', campusId: 1 };
      const createdDepartment = { id: 1, ...departmentData };

      jest.spyOn(repository, 'create').mockReturnValue(createdDepartment);
      jest.spyOn(repository, 'save').mockResolvedValue(createdDepartment);

      const result = await service.create(departmentData);
      expect(result).toEqual(createdDepartment);
    });
  });

  describe('findAll', () => {
    it('should return an array of departments', async () => {
      const departments = [
        { id: 1, name: 'Department 1', campusId: 1 },
        { id: 2, name: 'Department 2', campusId: 2 },
      ];

      jest.spyOn(repository, 'find').mockResolvedValue(departments);

      const result = await service.findAll();
      expect(result).toEqual(departments);
    });
  });

  describe('findOne', () => {
    it('should return a single department', async () => {
      const department = { id: 1, name: 'Test Department', campusId: 1 };

      jest.spyOn(repository, 'findOneBy').mockResolvedValue(department);

      const result = await service.findOne(1);
      expect(result).toEqual(department);
    });

    it('should throw an error if department is not found', async () => {
      jest.spyOn(repository, 'findOneBy').mockResolvedValue(undefined);

      try {
        await service.findOne(999);
      } catch (error) {
        expect(error.message).toBe('Department not found');
      }
    });
  });

  describe('update', () => {
    it('should update a department', async () => {
      const departmentData = { name: 'Updated Department', campusId: 2 };
      const updatedDepartment = { id: 1, ...departmentData };

      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
      jest.spyOn(service, 'findOne').mockResolvedValue(updatedDepartment);

      const result = await service.update(1, departmentData);
      expect(result).toEqual(updatedDepartment);
    });

    it('should throw an error if department is not found', async () => {
      const departmentData = { name: 'Updated Department', campusId: 2 };

      jest
        .spyOn(repository, 'update')
        .mockResolvedValue({ affected: 0, raw: [], generatedMaps: [] });

      try {
        await service.update(999, departmentData);
      } catch (error) {
        expect(error.message).toBe('Department not found');
      }
    });
  });

  describe('remove', () => {
    it('should remove a department', async () => {
      jest
        .spyOn(repository, 'delete')
        .mockResolvedValue({ affected: 1, raw: [] });

      await service.remove(1);
      expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw an error if department is not found', async () => {
      jest
        .spyOn(repository, 'delete')
        .mockResolvedValue({ affected: 0, raw: [] });

      try {
        await service.remove(999);
      } catch (error) {
        expect(error.message).toBe('Department not found');
      }
    });
  });
});
