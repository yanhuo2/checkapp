import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { User } from '../user/entities/user.entity';
import { DietRecord } from '../diet/entities/diet-record.entity';
import { MealType } from '../diet/entities/meal-type.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { Customer } from '../customer/entities/customer.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CheckinRecord, 
      CheckinGoal, 
      User, 
      DietRecord, 
      MealType,
      CheckinType,
      CheckinUnit,
      Customer
    ]),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
})
export class StatisticsModule {} 