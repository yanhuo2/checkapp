import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSourceEntity } from './entities/data-source.entity';
import { DataSourceService } from './data-source.service';
import { DataSourceController } from './data-source.controller';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';
import { HospitalModule } from '../hospital/hospital.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DataSourceEntity, HospitalSystemApi]),
  ],
  controllers: [DataSourceController],
  providers: [DataSourceService],
  exports: [DataSourceService],
})
export class DataSourceModule {
  /**
   * 使用HospitalSystemApi作为数据源
   */
  static forRoot(): DynamicModule {
    return {
      module: DataSourceModule,
      providers: [
        {
          provide: 'USE_HOSPITAL_SYSTEM_API',
          useValue: true,
        },
      ],
    };
  }
} 
