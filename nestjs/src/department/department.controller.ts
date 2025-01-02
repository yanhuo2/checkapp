import { Controller, Get, Post, Put, Delete, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { Department } from './entities/department.entity';

@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
async create(@Body() department: { name: string; campusId: number; }): Promise<Department> {
  try {
    return this.departmentService.create(department);
  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

  @Get()
async findAll(): Promise<Department[]> {
  try {
    return this.departmentService.findAll();
  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

  @Get(':id')
async findOne(@Param('id') id: string): Promise<Department> {
  try {
    const department = await this.departmentService.findOne(+id);
    if (!department) {
      throw new HttpException('Department not found', HttpStatus.NOT_FOUND);
    }
    return department;
  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

  @Put(':id')
async update(@Param('id') id: string, @Body() department: { name: string; campusId: number; }): Promise<Department> {
  try {
    return this.departmentService.update(+id, department);
  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

  @Delete(':id')
async remove(@Param('id') id: string): Promise<void> {
  try {
    await this.departmentService.remove(+id);
  } catch (error) {
    throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
}
