import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { HospitalService } from './hospital.service';
import { Hospital } from './entities/hospital.entity';
import { HospitalSystem } from './entities/hospital-system.entity';
import { HospitalSystemApi } from './entities/hospital-system-api.entity';

@Controller('hospital')
export class HospitalController {
  constructor(private readonly hospitalService: HospitalService) {}

  @Get()
  async findAll(): Promise<Hospital[]> {
    return this.hospitalService.findAllHospitals();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Hospital> {
    return this.hospitalService.findHospitalById(id);
  }

  @Get('system/all')
  async findAllSystems(): Promise<HospitalSystem[]> {
    return this.hospitalService.findAllSystems();
  }

  @Get('system/:id')
  async findSystem(@Param('id', ParseIntPipe) id: number): Promise<HospitalSystem> {
    return this.hospitalService.findSystemById(id);
  }

  @Get('api/:hospitalId/:systemId')
  async findApi(
    @Param('hospitalId', ParseIntPipe) hospitalId: number,
    @Param('systemId', ParseIntPipe) systemId: number,
  ): Promise<HospitalSystemApi> {
    return this.hospitalService.findApiByHospitalAndSystem(hospitalId, systemId);
  }

  @Get('api/tag/:tag')
  async findApiByTag(@Param('tag') tag: string): Promise<HospitalSystemApi> {
    return this.hospitalService.findApiByTag(tag);
  }
} 