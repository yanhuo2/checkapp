import { Controller, Get, Param, ParseIntPipe, NotFoundException } from '@nestjs/common';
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

// 添加新的控制器处理/api/hospital/api/:id路径
@Controller('api/hospital')
export class HospitalApiController {
  constructor(private readonly hospitalService: HospitalService) {}

  @Get('api/:id')
  async findApiById(@Param('id', ParseIntPipe) id: number): Promise<any> {
    try {
      const api = await this.hospitalService.findApiById(id);
      if (!api) {
        throw new NotFoundException(`API配置ID ${id} 不存在`);
      }
      return api;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      // 返回空对象而不是抛出异常
      return {};
    }
  }
} 