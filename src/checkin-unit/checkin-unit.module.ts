import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinUnit } from './entities/checkin-unit.entity';
import { CheckinUnitController } from './checkin-unit.controller';
import { CheckinUnitService } from './checkin-unit.service';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinUnit])],
  controllers: [CheckinUnitController],
  providers: [CheckinUnitService],
})
export class CheckinUnitModule {}
