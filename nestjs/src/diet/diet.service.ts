import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { DietRecord } from './entities/diet-record.entity';
import { MealType } from './entities/meal-type.entity';

@Injectable()
export class DietService {
  private readonly logger = new Logger(DietService.name);

  constructor(
    @InjectRepository(DietRecord)
    private readonly dietRecordRepository: Repository<DietRecord>,
    @InjectRepository(MealType)
    private readonly mealTypeRepository: Repository<MealType>,
  ) {}

  async queryRecords(phone: string, startDate?: string, endDate?: string): Promise<DietRecord[]> {
    try {
      const queryBuilder = this.dietRecordRepository
        .createQueryBuilder('record')
        .leftJoinAndSelect('record.meal_type', 'meal_type')
        .where('record.phone = :phone', { phone });

      if (startDate && endDate) {
        queryBuilder.andWhere('record.record_time BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        });
      }

      queryBuilder.orderBy('record.record_time', 'DESC');

      const records = await queryBuilder.getMany();

      return records.map(record => ({
        ...record,
        meal_type_name: record.meal_type?.name,
      }));
    } catch (error) {
      this.logger.error(`Error querying diet records: ${error.message}`);
      throw error;
    }
  }

  async submitRecord(
    phone: string,
    mealTypeId: number,
    description: string,
    recordTime: string,
  ): Promise<DietRecord> {
    try {
      // 验证餐食类型是否存在
      const mealType = await this.mealTypeRepository.findOneBy({ id: mealTypeId });
      if (!mealType) {
        throw new Error('Invalid meal type');
      }

      // 创建新记录
      const record = this.dietRecordRepository.create({
        phone,
        meal_type_id: mealTypeId,
        description,
        record_time: new Date(recordTime),
      });

      // 保存记录
      return await this.dietRecordRepository.save(record);
    } catch (error) {
      this.logger.error(`Error submitting diet record: ${error.message}`);
      throw error;
    }
  }

  // 初始化餐食类型
  async initializeMealTypes() {
    try {
      const existingTypes = await this.mealTypeRepository.find();
      if (existingTypes.length === 0) {
        const defaultTypes = [
          { name: '早餐', description: '早上6:00-9:00的餐食' },
          { name: '中餐', description: '中午11:00-14:00的餐食' },
          { name: '晚餐', description: '晚上17:00-20:00的餐食' },
          { name: '加餐', description: '其他时间的餐食' },
        ];

        for (const type of defaultTypes) {
          await this.mealTypeRepository.save(this.mealTypeRepository.create(type));
        }
        this.logger.log('Meal types initialized successfully');
      }
    } catch (error) {
      this.logger.error(`Error initializing meal types: ${error.message}`);
      throw error;
    }
  }
} 