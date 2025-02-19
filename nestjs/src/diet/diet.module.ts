import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DietController } from './diet.controller';
import { DietService } from './diet.service';
import { DietRecord } from './entities/diet-record.entity';
import { MealType } from './entities/meal-type.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DietRecord, MealType, CheckinRecord]),
  ],
  controllers: [DietController],
  providers: [DietService],
  exports: [DietService],
})
export class DietModule implements OnModuleInit {
  constructor(private readonly dietService: DietService) {}

  async onModuleInit() {
    // 初始化餐食类型
    await this.dietService.initializeMealTypes();
  }
} 