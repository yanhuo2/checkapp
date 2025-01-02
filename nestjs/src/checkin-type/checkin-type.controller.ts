import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { CheckinTypeService } from './checkin-type.service';
import { CheckinTypeEntity } from './entities/checkin-type.entity';

@Controller('checkin-type')
export class CheckinTypeController {
  constructor(private readonly checkinTypeService: CheckinTypeService) {}

  @Post()
  create(@Body() createCheckinTypeDto: Partial<CheckinTypeEntity>) {
    return this.checkinTypeService.create(createCheckinTypeDto);
  }

  @Get()
  findAll() {
    return this.checkinTypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.checkinTypeService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.checkinTypeService.remove(+id);
  }
}
