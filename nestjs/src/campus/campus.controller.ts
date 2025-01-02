import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { CampusService } from './campus.service';
import { Campus } from './entities/campus.entity';

@Controller('campus')
export class CampusController {
  constructor(private readonly campusService: CampusService) {}

  @Get()
  findAll(): Promise<Campus[]> {
    return this.campusService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Campus> {
    return this.campusService.findOne(+id);
  }

  @Post()
  create(@Body() campus: Campus): Promise<Campus> {
    return this.campusService.create(campus);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.campusService.remove(+id);
  }
}
