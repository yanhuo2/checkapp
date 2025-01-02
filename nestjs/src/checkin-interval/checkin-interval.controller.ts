import { Controller, Get, Param, Delete } from '@nestjs/common';
import { CheckinIntervalService } from './checkin-interval.service';
import { CheckinInterval } from './entities/checkin-interval.entity';

@Controller('checkin-interval')
export class CheckinIntervalController {
  constructor(private readonly checkinIntervalService: CheckinIntervalService) {}

  @Get()
  findAll(): Promise<CheckinInterval[]> {
    return this.checkinIntervalService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<CheckinInterval> {
    return this.checkinIntervalService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.checkinIntervalService.remove(+id);
  }
}
