import { Controller, Get, Param } from '@nestjs/common';
import { DataSourceService } from './data-source.service';
import { DataSourceEntity } from './entities/data-source.entity';

@Controller('api/data-sources')
export class DataSourceController {
  constructor(private readonly dataSourceService: DataSourceService) {}

  @Get()
  async findAll(): Promise<DataSourceEntity[]> {
    return this.dataSourceService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<DataSourceEntity> {
    return this.dataSourceService.findOne(+id);
  }
} 