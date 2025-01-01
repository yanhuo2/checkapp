import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { CheckinGoalService } from './checkin_goal.service';
import { CheckinGoal } from './entities/checkin-goal.entity';

@Controller('checkin-goal')
export class CheckinGoalController {
  constructor(private readonly checkinGoalService: CheckinGoalService) {}

  @Post()
  create(@Body() checkinGoal: Partial<CheckinGoal>) {
    return this.checkinGoalService.create(checkinGoal);
  }

  @Get()
  findAll() {
    return this.checkinGoalService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.checkinGoalService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() checkinGoal: Partial<CheckinGoal>) {
    return this.checkinGoalService.update(+id, checkinGoal);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.checkinGoalService.remove(+id);
  }
}
