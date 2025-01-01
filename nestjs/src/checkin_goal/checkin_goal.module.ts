import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinGoalController } from './checkin_goal.controller';
import { CheckinGoalService } from './checkin_goal.service';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinGoal])],
  controllers: [CheckinGoalController],
  providers: [CheckinGoalService],
})
export class CheckinGoalModule {}
