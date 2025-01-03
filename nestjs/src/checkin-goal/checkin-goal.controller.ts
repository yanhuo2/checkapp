import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { CheckinGoalService } from './checkin-goal.service';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { UpdateResult, DeleteResult } from 'typeorm';

@Controller('checkin-goal')
export class CheckinGoalController {
  constructor(private readonly checkinGoalService: CheckinGoalService) {}

  @Get()
  findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalService.findAll();
  }

  @Get('/byphone')
  findByPhone(@Query('phone') phone: string): Promise<CheckinGoal[]> {
    return this.checkinGoalService.findByPhone(phone);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<CheckinGoal> {
    return this.checkinGoalService.findOne(+id);
  }

  @Post()
  create(@Body() checkinGoal: CheckinGoal): Promise<CheckinGoal> {
    return this.checkinGoalService.create(checkinGoal);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() checkinGoal: CheckinGoal): Promise<UpdateResult> {
    return this.checkinGoalService.update(+id, checkinGoal);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<DeleteResult> {
    return this.checkinGoalService.remove(+id);
  }
}
