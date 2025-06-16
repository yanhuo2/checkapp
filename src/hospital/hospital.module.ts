import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hospital } from './entities/hospital.entity';
import { HospitalSystem } from './entities/hospital-system.entity';
import { HospitalSystemApi } from './entities/hospital-system-api.entity';
import { HospitalService } from './hospital.service';
import { HospitalController } from './hospital.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Hospital,
      HospitalSystem,
      HospitalSystemApi,
    ]),
  ],
  providers: [HospitalService],
  controllers: [HospitalController],
  exports: [HospitalService, TypeOrmModule],
})
export class HospitalModule {} 