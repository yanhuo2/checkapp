import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { GroupsService } from './groups.service';
import { Group } from './entities/group.entity';

@ApiTags('groups')
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all groups' })
  @ApiResponse({ status: 200, description: 'Return an array of groups', type: [Group] })
  async findAll(): Promise<Group[]> {
    return this.groupsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to retrieve', required: true })
  @ApiResponse({ status: 200, description: 'Return a single group', type: Group })
  async findOne(@Param('id') id: string): Promise<Group> {
    return this.groupsService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new group' })
  @ApiBody({ description: 'Group object to create', type: Group })
  @ApiResponse({ status: 201, description: 'Group created successfully', type: Group })
  async create(@Body() group: Partial<Group>): Promise<Group> {
    return this.groupsService.create(group);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to update', required: true })
  @ApiBody({ description: 'Group object to update', type: Group })
  @ApiResponse({ status: 200, description: 'Group updated successfully' })
  async update(@Param('id') id: string, @Body() group: Partial<Group>): Promise<void> {
    return this.groupsService.update(+id, group);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a group by ID' })
  @ApiParam({ name: 'id', description: 'ID of the group to delete', required: true })
  @ApiResponse({ status: 200, description: 'Group deleted successfully' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.groupsService.remove(+id);
  }
}
