import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Department } from './entities/department.entity';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    private dataSource: DataSource
  ) {}

  async create(department: Partial<Department>): Promise<Department> {
    const newDepartment = this.departmentRepository.create(department);
    return this.departmentRepository.save(newDepartment);
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find();
  }

  async findOne(id: number): Promise<Department> {
    return this.departmentRepository.findOneBy({ id });
  }

  async update(id: number, department: Partial<Department>): Promise<Department> {
    await this.departmentRepository.update(id, department);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 先将引用该部门的用户的部门ID设为 NULL
      await queryRunner.query(`
        UPDATE User 
        SET DepartmentID = NULL 
        WHERE DepartmentID = ?
      `, [id]);

      // 然后删除部门
      const result = await this.departmentRepository.delete(id);
      if (result.affected === 0) {
        throw new HttpException('Department not found', HttpStatus.NOT_FOUND);
      }
      
      await queryRunner.commitTransaction();
      console.log(`Delete result:`, result);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Delete error:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
