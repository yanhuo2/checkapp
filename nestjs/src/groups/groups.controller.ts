import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { GroupsService } from './groups.service';
import { Groups } from './entities/groups.entity';

@ApiTags('groups')
@Controller('api/groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new group' })
  @ApiBody({
    description: 'Group object to create',
    type: Groups,
    examples: {
      'Example 1': {
        value: { name: '组1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '组2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Group created successfully', type: Groups })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() group: Partial<Groups>): Promise<Groups> {
    try {
      return this.groupsService.create(group);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all groups' })
  @ApiResponse({ status: 200, description: 'Return an array of groups', type: [Groups] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Groups[]> {
    try {
      return this.groupsService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single group', type: Groups })
  @ApiResponse({ status: 404, description: 'Group not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Groups> {
    try {
      const group = await this.groupsService.findOne(+id);
      if (!group) {
        throw new HttpException('Group not found', HttpStatus.NOT_FOUND);
      }
      return group;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to update', required: true, example: 1 })
  @ApiBody({
    description: 'Group object to update',
    type: Groups,
    examples: {
      'Example 1': {
        value: { name: '组1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '组2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Group updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() group: Partial<Groups>): Promise<Groups> {
    try {
      return this.groupsService.update(+id, group);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Group deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.groupsService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
