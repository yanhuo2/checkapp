import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hospital } from './entities/hospital.entity';
import { HospitalSystem } from './entities/hospital-system.entity';
import { HospitalSystemApi } from './entities/hospital-system-api.entity';

@Injectable()
export class HospitalService {
  constructor(
    @InjectRepository(Hospital)
    private hospitalRepository: Repository<Hospital>,
    
    @InjectRepository(HospitalSystem)
    private hospitalSystemRepository: Repository<HospitalSystem>,
    
    @InjectRepository(HospitalSystemApi)
    private hospitalSystemApiRepository: Repository<HospitalSystemApi>,
  ) {}

  // 获取所有医院
  async findAllHospitals(): Promise<Hospital[]> {
    return this.hospitalRepository.find();
  }

  // 根据ID获取医院
  async findHospitalById(id: number): Promise<Hospital> {
    return this.hospitalRepository.findOne({
      where: { ID: id },
      relations: ['apis']
    });
  }

  // 获取系统列表
  async findAllSystems(): Promise<HospitalSystem[]> {
    return this.hospitalSystemRepository.find();
  }

  // 根据ID获取系统
  async findSystemById(id: number): Promise<HospitalSystem> {
    return this.hospitalSystemRepository.findOne({
      where: { ID: id },
      relations: ['apis']
    });
  }

  // 根据医院ID和系统ID获取API
  async findApiByHospitalAndSystem(hospitalId: number, systemId: number): Promise<HospitalSystemApi> {
    return this.hospitalSystemApiRepository.findOne({
      where: { hospitalId, systemId }
    });
  }

  // 根据标签获取API
  async findApiByTag(tag: string): Promise<HospitalSystemApi> {
    return this.hospitalSystemApiRepository.findOne({
      where: { tag }
    });
  }
  
  // 根据ID获取API配置
  async findApiById(id: number): Promise<HospitalSystemApi> {
    try {
      return await this.hospitalSystemApiRepository.findOne({
        where: { ID: id }
      });
    } catch (error) {
      return null;
    }
  }
} 