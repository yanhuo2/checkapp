import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinGoalController } from './checkin-goal.controller';
import { CheckinGoalService } from './checkin-goal.service';
import { CheckinGoalRepository } from './entities/checkin-goal.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinGoal])],
  controllers: [CheckinGoalController],
  providers: [CheckinGoalService, CheckinGoalRepository],
  exports: [CheckinGoalService],
})
export class CheckinGoalModule {}
