import { Test, TestingModule } from '@nestjs/testing';
import { DepartmentController } from './department.controller';
import { DepartmentService } from './department.service';
import { Department } from './entities/department.entity';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('DepartmentController', () => {
  let controller: DepartmentController;
  let service: DepartmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DepartmentController],
      providers: [
        {
          provide: DepartmentService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<DepartmentController>(DepartmentController);
    service = module.get<DepartmentService>(DepartmentService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new department', async () => {
      const createDepartmentDto = { name: 'Test Department', campusId: 1 };
      const mockDepartment = {
        id: 1,
        name: 'Test Department',
        campusId: 1,
      } as Department;

      jest.spyOn(service, 'create').mockResolvedValue(mockDepartment);

      const result = await controller.create(createDepartmentDto);
      expect(result).toEqual(mockDepartment);
    });

    it('should throw an error if service throws an error', async () => {
      const createDepartmentDto = { name: 'Test Department', campusId: 1 };

      jest
        .spyOn(service, 'create')
        .mockRejectedValue(
          new HttpException('Service error', HttpStatus.INTERNAL_SERVER_ERROR),
        );

      await expect(controller.create(createDepartmentDto)).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of departments', async () => {
      const mockDepartments = [
        { id: 1, name: 'Test Department 1', campusId: 1 } as Department,
        { id: 2, name: 'Test Department 2', campusId: 1 } as Department,
      ];

      jest.spyOn(service, 'findAll').mockResolvedValue(mockDepartments);

      const result = await controller.findAll();
      expect(result).toEqual(mockDepartments);
    });

    it('should throw an error if service throws an error', async () => {
      jest
        .spyOn(service, 'findAll')
        .mockRejectedValue(
          new HttpException('Service error', HttpStatus.INTERNAL_SERVER_ERROR),
        );

      await expect(controller.findAll()).rejects.toThrow(HttpException);
    });
  });

  describe('findOne', () => {
    it('should return a single department', async () => {
      const mockDepartment = {
        id: 1,
        name: 'Test Department',
        campusId: 1,
      } as Department;

      jest.spyOn(service, 'findOne').mockResolvedValue(mockDepartment);

      const result = await controller.findOne('1');
      expect(result).toEqual(mockDepartment);
    });

    it('should throw an error if department is not found', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(null);

      await expect(controller.findOne('999')).rejects.toThrow(HttpException);
    });

    it('should throw an error if service throws an error', async () => {
      jest
        .spyOn(service, 'findOne')
        .mockRejectedValue(
          new HttpException('Service error', HttpStatus.INTERNAL_SERVER_ERROR),
        );

      await expect(controller.findOne('1')).rejects.toThrow(HttpException);
    });
  });

  describe('update', () => {
    it('should update a department', async () => {
      const updateDepartmentDto = { name: 'Updated Department', campusId: 1 };
      const mockDepartment = {
        id: 1,
        name: 'Updated Department',
        campusId: 1,
      } as Department;

      jest.spyOn(service, 'update').mockResolvedValue(mockDepartment);

      const result = await controller.update('1', updateDepartmentDto);
      expect(result).toEqual(mockDepartment);
    });

    it('should throw an error if service throws an error', async () => {
      const updateDepartmentDto = { name: 'Updated Department', campusId: 1 };

      jest
        .spyOn(service, 'update')
        .mockRejectedValue(
          new HttpException('Service error', HttpStatus.INTERNAL_SERVER_ERROR),
        );

      await expect(controller.update('1', updateDepartmentDto)).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a department', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);

      await controller.remove('1');
      expect(service.remove).toHaveBeenCalledWith(1);
    });

    it('should throw an error if service throws an error', async () => {
      jest
        .spyOn(service, 'remove')
        .mockRejectedValue(
          new HttpException('Service error', HttpStatus.INTERNAL_SERVER_ERROR),
        );

      await expect(controller.remove('1')).rejects.toThrow(HttpException);
    });
  });
});
