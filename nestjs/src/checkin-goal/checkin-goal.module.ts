import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinGoalController } from './checkin-goal.controller';
import { CheckinGoalService } from './checkin-goal.service';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinGoal])],
  controllers: [CheckinGoalController],
  providers: [CheckinGoalService],
})
export class CheckinGoalModule {}
