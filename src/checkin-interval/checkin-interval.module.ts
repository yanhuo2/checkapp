import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinInterval } from './entities/checkin-interval.entity';
import { CheckinIntervalService } from './checkin-interval.service';
import { CheckinIntervalController } from './checkin-interval.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinInterval])],
  providers: [CheckinIntervalService],
  controllers: [CheckinIntervalController],
})
export class CheckinIntervalModule {}
