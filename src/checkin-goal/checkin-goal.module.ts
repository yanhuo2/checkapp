import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinGoalController } from './checkin-goal.controller';
import { CheckinGoalService } from './checkin-goal.service';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Customer } from '../customer/entities/customer.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CheckinGoal,
      CheckinType,
      CheckinUnit,
      CheckinInterval,
      Customer,
    ]),
  ],
  controllers: [CheckinGoalController],
  providers: [CheckinGoalService],
  exports: [CheckinGoalService],
})
export class CheckinGoalModule {}
