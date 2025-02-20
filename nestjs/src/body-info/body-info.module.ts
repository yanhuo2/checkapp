import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BodyInfoController } from './body-info.controller';
import { BodyInfoService } from './body-info.service';
import { Customer } from '../customer/entities/customer.entity';
import { WeightTarget } from './entities/weight-target.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer, WeightTarget]),
  ],
  controllers: [BodyInfoController],
  providers: [BodyInfoService],
  exports: [BodyInfoService],
})
export class BodyInfoModule {} 