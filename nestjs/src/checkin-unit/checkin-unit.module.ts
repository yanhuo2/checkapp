import { Module } from '@nestjs/common';
import { CheckinUnitController } from './checkin-unit.controller';
import { CheckinUnitService } from './checkin-unit.service';

@Module({
  controllers: [CheckinUnitController],
  providers: [CheckinUnitService]
})
export class CheckinUnitModule {}
