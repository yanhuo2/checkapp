import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { DataSourceEntity } from './entities/data-source.entity';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';

@Injectable()
export class DataSourceService {
  constructor(
    @InjectRepository(DataSourceEntity)
    private dataSourceRepository: Repository<DataSourceEntity>,
    
    @InjectRepository(HospitalSystemApi)
    private hospitalSystemApiRepository: Repository<HospitalSystemApi>,
  ) {}

  // 安全地获取ID，兼容新旧数据源结构
  getSourceId(source: any): number {
    return source?.ID || source?.id;
  }

  async findAll(): Promise<any[]> {
    // 尝试从新表查询，如果失败则从旧表查询
    try {
      return await this.hospitalSystemApiRepository.find();
    } catch (error) {
      console.warn('从新表查询失败，尝试从旧表查询', error);
      return this.dataSourceRepository.find();
    }
  }

  async findOne(id: number): Promise<any> {
    // 尝试从新表查询，如果失败则从旧表查询
    try {
      return await this.hospitalSystemApiRepository.findOne({
        where: { ID: id }
      });
    } catch (error) {
      console.warn('从新表查询失败，尝试从旧表查询', error);
      return this.dataSourceRepository.findOne({
        where: { id }
      });
    }
  }

  async findByTag(tag: string): Promise<any> {
    // 尝试从新表查询，如果失败则从旧表查询
    try {
      return await this.hospitalSystemApiRepository.findOne({
        where: { tag }
      });
    } catch (error) {
      console.warn('从新表查询失败，尝试从旧表查询', error);
      return this.dataSourceRepository.findOne({
        where: { tag }
      });
    }
  }

  /**
   * 按照标签前缀查询多个数据源
   * @param tagPrefix 标签前缀
   * @returns 符合前缀的所有数据源列表
   */
  async findByTagPrefix(tagPrefix: string): Promise<any[]> {
    // 尝试从新表查询，如果失败则从旧表查询
    try {
      return await this.hospitalSystemApiRepository.find({
        where: {
          tag: Like(`${tagPrefix}%`)
        }
      });
    } catch (error) {
      console.warn('从新表查询失败，尝试从旧表查询', error);
      return this.dataSourceRepository.find({
        where: {
          tag: Like(`${tagPrefix}%`)
        }
      });
    }
  }

  /**
   * 按照条件查询数据源
   * @param options 查询条件
   * @returns 符合条件的所有数据源列表
   */
  async find(options: { where?: any }): Promise<any[]> {
    // 处理查询条件字段名不一致的问题
    const newOptions = { ...options };
    
    if (newOptions.where && newOptions.where.system_id !== undefined) {
      newOptions.where.systemId = newOptions.where.system_id;
      delete newOptions.where.system_id;
    }
    
    // 尝试从新表查询，如果失败则从旧表查询
    try {
      return await this.hospitalSystemApiRepository.find(newOptions);
    } catch (error) {
      console.warn('从新表查询失败，尝试从旧表查询', error);
      return this.dataSourceRepository.find(options);
    }
  }
} 