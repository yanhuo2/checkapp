import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinTypeController } from './checkin-type.controller';
import { CheckinTypeService } from './checkin-type.service';
import { CheckinType } from './entities/checkin-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinType])],
  controllers: [CheckinTypeController],
  providers: [CheckinTypeService],
})
export class CheckinTypeModule {}
