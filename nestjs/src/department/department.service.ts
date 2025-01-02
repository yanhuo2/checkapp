import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
  ) {}

  async create(department: { name: string; campusId: number; }): Promise<Department> {
    const newDepartment = this.departmentRepository.create(department);
    return this.departmentRepository.save(newDepartment);
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find();
  }

  async findOne(id: number): Promise<Department> {
    return this.departmentRepository.findOneBy({ id });
  }

  async update(id: number, department: { name: string; campusId: number; }): Promise<Department> {
    await this.departmentRepository.update(id, department);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.departmentRepository.delete(id);
  }
}
