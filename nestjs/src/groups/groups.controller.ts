import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { Group } from './entities/group.entity';

@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Get()
  async findAll(): Promise<Group[]> {
    return this.groupsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Group> {
    return this.groupsService.findOne(+id);
  }

  @Post()
  async create(@Body() group: Partial<Group>): Promise<Group> {
    return this.groupsService.create(group);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() group: Partial<Group>): Promise<void> {
    return this.groupsService.update(+id, group);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.groupsService.remove(+id);
  }
}
