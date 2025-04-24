import { Test, TestingModule } from '@nestjs/testing';
import { DepartmentModule } from './department.module';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from './entities/department.entity';
import { Campus } from '../campus/entities/campus.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataSource } from 'typeorm';

describe('DepartmentModule', () => {
  let module: TestingModule;
  let departmentRepository: Repository<Department>;
  let campusRepository: Repository<Campus>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: 'root',
          password: '',
          database: 'test_db',
          entities: [Department],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Department, Campus]),
      ],
      controllers: [DepartmentController],
      providers: [DepartmentService],
    }).compile();

    departmentRepository = module.get<Repository<Department>>(
      getRepositoryToken(Department),
    );
    campusRepository = module.get<Repository<Campus>>(
      getRepositoryToken(Campus),
    );
  }, 10000); // Increase timeout to 10 seconds

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide DepartmentService', () => {
    const departmentService = module.get<DepartmentService>(DepartmentService);
    expect(departmentService).toBeDefined();
  });

  it('should have DepartmentController', () => {
    const departmentController =
      module.get<DepartmentController>(DepartmentController);
    expect(departmentController).toBeDefined();
  });
});
