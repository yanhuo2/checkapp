import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { AdviceTypeService } from './advice-type.service';
import { AdviceType } from './entities/advice-type.entity';

@Controller('advice-type')
export class AdviceTypeController {
  constructor(private readonly adviceTypeService: AdviceTypeService) {}

  @Get()
  async findAll(): Promise<AdviceType[]> {
    return this.adviceTypeService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<AdviceType> {
    return this.adviceTypeService.findOne(id);
  }

  @Post()
  async create(@Body() adviceType: Partial<AdviceType>): Promise<AdviceType> {
    return this.adviceTypeService.create(adviceType);
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() adviceType: Partial<AdviceType>): Promise<AdviceType> {
    return this.adviceTypeService.update(id, adviceType);
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return this.adviceTypeService.remove(id);
  }
}
