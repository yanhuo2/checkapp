import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { HealthPlan } from './entities/health-plan.entity';
import { HealthPlanService } from './services/health-plan.service';
import { HealthPlanDifyService } from './services/health-plan-dify.service';
import { HealthPlanController } from './controllers/health-plan.controller';
import { DifyApiService } from '../order/dify-api.service';
import { HealthRecordModule } from '../health-record/health-record.module';

/**
 * 健康管理方案模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([HealthPlan]),
    ConfigModule,
    HealthRecordModule, // 添加健康记录模块依赖
  ],
  controllers: [HealthPlanController],
  providers: [
    HealthPlanService,
    HealthPlanDifyService,
    DifyApiService,
  ],
  exports: [
    HealthPlanService,
    HealthPlanDifyService,
  ],
})
export class HealthPlanModule {}
