import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { DepartmentService } from './department.service';
import { Department } from './entities/department.entity';

@ApiTags('department')
@Controller('api/department')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new department' })
  @ApiBody({
    description: 'Department object to create',
    type: Department,
    examples: {
      'Example 1': {
        value: { name: '部门1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '部门2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Department created successfully', type: Department })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() department: Partial<Department>): Promise<Department> {
    try {
      return this.departmentService.create(department);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all departments' })
  @ApiResponse({ status: 200, description: 'Return an array of departments', type: [Department] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Department[]> {
    try {
      return this.departmentService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a department by ID' })
  @ApiParam({ name: 'id', description: 'ID of the department to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single department', type: Department })
  @ApiResponse({ status: 404, description: 'Department not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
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
  @ApiOperation({ summary: 'Update a department by ID' })
  @ApiParam({ name: 'id', description: 'ID of the department to update', required: true, example: 1 })
  @ApiBody({
    description: 'Department object to update',
    type: Department,
    examples: {
      'Example 1': {
        value: { name: '部门1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '部门2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Department updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() department: Partial<Department>): Promise<Department> {
    try {
      return this.departmentService.update(+id, department);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a department by ID' })
  @ApiParam({ name: 'id', description: 'ID of the department to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Department deleted successfully' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      console.log(`Attempting to delete department with ID: ${id}`);
      const department = await this.departmentService.findOne(+id);
      if (!department) {
        throw new HttpException('Department not found', HttpStatus.NOT_FOUND);
      }
      await this.departmentService.remove(+id);
      console.log(`Successfully deleted department with ID: ${id}`);
    } catch (error) {
      console.error('Error deleting department:', error);
      throw new HttpException(
        error.message || 'Internal server error',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
