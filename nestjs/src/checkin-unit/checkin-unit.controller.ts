import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { CheckinUnitService } from './checkin-unit.service';
import { CheckinUnit } from './entities/checkin-unit.entity';

@Controller('checkin-unit')
export class CheckinUnitController {
  constructor(private readonly checkinUnitService: CheckinUnitService) {}

  @Post()
  create(@Body() createCheckinUnitDto: Partial<CheckinUnit>) {
    return this.checkinUnitService.create(createCheckinUnitDto);
  }

  @Get()
  findAll() {
    return this.checkinUnitService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.checkinUnitService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateCheckinUnitDto: Partial<CheckinUnit>) {
    return this.checkinUnitService.update(+id, updateCheckinUnitDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.checkinUnitService.remove(+id);
  }
}
