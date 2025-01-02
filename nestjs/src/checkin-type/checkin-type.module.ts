import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinTypeController } from './checkin-type.controller';
import { CheckinTypeService } from './checkin-type.service';
import { CheckinTypeEntity } from './entities/checkin-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinTypeEntity])],
  controllers: [CheckinTypeController],
  providers: [CheckinTypeService],
})
export class CheckinTypeModule {}
