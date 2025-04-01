import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataSourceEntity } from './entities/data-source.entity';

@Injectable()
export class DataSourceService {
  constructor(
    @InjectRepository(DataSourceEntity)
    private dataSourceRepository: Repository<DataSourceEntity>,
  ) {}

  async findAll(): Promise<DataSourceEntity[]> {
    return this.dataSourceRepository.find();
  }

  async findOne(id: number): Promise<DataSourceEntity> {
    return this.dataSourceRepository.findOneBy({ id });
  }

  async findByTag(tag: string): Promise<DataSourceEntity> {
    return this.dataSourceRepository.findOneBy({ tag });
  }
} 