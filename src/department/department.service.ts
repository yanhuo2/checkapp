import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { CampusService } from '../campus/campus.service';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    private campusService: CampusService,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto) {
    const campus = await this.campusService.findOne(
      createDepartmentDto.campusId,
    );
    if (!campus) {
      throw new NotFoundException(
        `Campus with ID ${createDepartmentDto.campusId} not found`,
      );
    }

    const department = this.departmentRepository.create(createDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find({
      relations: ['campus'],
      select: {
        ID: true,
        name: true,
        campusId: true,
      },
    });
  }

  async findOne(id: number): Promise<Department> {
    return this.departmentRepository.findOne({
      where: { ID: id },
      relations: ['campus'],
      select: {
        ID: true,
        name: true,
        campusId: true,
      },
    });
  }

  async update(id: number, updateDepartmentDto: UpdateDepartmentDto) {
    const department = await this.departmentRepository.findOne({
      where: { ID: id },
    });
    if (!department) {
      return null;
    }

    if (updateDepartmentDto.campusId) {
      const campus = await this.campusService.findOne(
        updateDepartmentDto.campusId,
      );
      if (!campus) {
        throw new NotFoundException(
          `Campus with ID ${updateDepartmentDto.campusId} not found`,
        );
      }
    }

    Object.assign(department, updateDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async remove(id: number) {
    const department = await this.departmentRepository.findOne({
      where: { ID: id },
    });
    if (!department) {
      return null;
    }
    return this.departmentRepository.remove(department);
  }
}
