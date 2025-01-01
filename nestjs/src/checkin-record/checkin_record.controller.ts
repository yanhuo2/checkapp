import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { CheckinRecordService } from './checkin_record.service';
import { CheckinRecord } from './entities/checkin-record.entity';

@Controller('checkin-record')
export class CheckinRecordController {
  constructor(private readonly checkinRecordService: CheckinRecordService) {}

  @Post()
  create(@Body() checkinRecord: Partial<CheckinRecord>) {
    return this.checkinRecordService.create(checkinRecord);
  }

  @Get()
  findAll() {
    return this.checkinRecordService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.checkinRecordService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() checkinRecord: Partial<CheckinRecord>) {
    return this.checkinRecordService.update(+id, checkinRecord);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.checkinRecordService.remove(+id);
  }
}
