import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CheckinUnitService } from './checkin-unit.service';


@Controller('checkin-unit')
export class CheckinUnitController {
  constructor(private readonly checkinUnitService: CheckinUnitService) {}



  @Get()
  async findAll() {
    return await this.checkinUnitService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.checkinUnitService.findOne(+id);
  }



  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.checkinUnitService.remove(+id);
  }
}
