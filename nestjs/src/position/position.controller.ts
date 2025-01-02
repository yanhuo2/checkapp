import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { PositionService } from './position.service';
import { Position } from './entities/position.entity';

@Controller('positions')
export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  @Get()
  findAll(): Promise<Position[]> {
    return this.positionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<Position> {
    return this.positionService.findOne(id);
  }

  @Post()
  create(@Body() positionDto: Partial<Position>): Promise<Position> {
    return this.positionService.create(positionDto);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() positionDto: Partial<Position>): Promise<Position> {
    return this.positionService.update(id, positionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.positionService.remove(id);
  }
}
