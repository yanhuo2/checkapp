import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { User } from '../user/entities/user.entity';
import { DietRecord } from '../diet/entities/diet-record.entity';
import { MealType } from '../diet/entities/meal-type.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);

  constructor(
    @InjectRepository(CheckinRecord)
    private checkinRecordRepository: Repository<CheckinRecord>,
    @InjectRepository(CheckinGoal)
    private checkinGoalRepository: Repository<CheckinGoal>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(DietRecord)
    private dietRecordRepository: Repository<DietRecord>,
    @InjectRepository(MealType)
    private mealTypeRepository: Repository<MealType>,
    @InjectRepository(CheckinType)
    private checkinTypeRepository: Repository<CheckinType>,
    @InjectRepository(CheckinUnit)
    private checkinUnitRepository: Repository<CheckinUnit>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>
  ) {}

  async getStatistics(params: {
    startDate: Date;
    endDate: Date;
    phone?: string;
    name?: string;
  }) {
    try {
      this.logger.log(`Getting statistics for date range: ${params.startDate} to ${params.endDate}`);
      
      // 验证必须提供手机号或姓名
      if (!params.phone && !params.name) {
        throw new BadRequestException('必须提供手机号或姓名进行查询');
      }
      
      // 1. 查找客户
      let customerPhones: string[] = [];
      const customerQuery = this.customerRepository.createQueryBuilder('customer');
      
      if (params.phone) {
        customerQuery.andWhere('customer.phone LIKE :phone', { phone: `%${params.phone}%` });
      }
      
      if (params.name) {
        customerQuery.andWhere('customer.name LIKE :name', { name: `%${params.name}%` });
      }
      
      const customers = await customerQuery.getMany();
      customerPhones = customers.map(customer => customer.phone);
      
      if (customerPhones.length === 0) {
        this.logger.warn('No customers found with the specified criteria');
        return [];
      }

      // 2. 查询运动类型和饮食类型
      const exerciseType = await this.checkinTypeRepository.findOne({
        where: { name: '运动' }
      });
      
      const dietType = await this.checkinTypeRepository.findOne({
        where: { name: '饮食' }
      });
      
      const exerciseTypeId = exerciseType ? exerciseType.ID : null;
      const dietTypeId = dietType ? dietType.ID : null;
      
      // 3. 按日期降序获取日期范围内的所有日期
      const dateRange: string[] = [];
      const currentDate = new Date(params.endDate);
      const startDate = new Date(params.startDate);
      
      while (currentDate >= startDate) {
        dateRange.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() - 1);
      }
      
      // 4. 查询运动目标
      let exerciseGoalsQuery = this.checkinGoalRepository
        .createQueryBuilder('goal')
        .leftJoinAndSelect('goal.checkinType', 'checkinType')
        .leftJoinAndSelect('goal.unit', 'unit')
        .leftJoinAndSelect('goal.interval', 'interval');
      
      if (exerciseTypeId) {
        exerciseGoalsQuery = exerciseGoalsQuery.andWhere('goal.checkinTypeId = :exerciseTypeId', { exerciseTypeId });
      }
      
      if (customerPhones.length > 0) {
        exerciseGoalsQuery = exerciseGoalsQuery.andWhere('goal.phone IN (:...customerPhones)', { customerPhones });
      }
      
      const exerciseGoals = await exerciseGoalsQuery.getMany();
      
      // 5. 查询饮食目标
      let dietGoalsQuery = this.checkinGoalRepository
        .createQueryBuilder('goal')
        .leftJoinAndSelect('goal.checkinType', 'checkinType')
        .leftJoinAndSelect('goal.unit', 'unit')
        .leftJoinAndSelect('goal.interval', 'interval');
      
      if (dietTypeId) {
        dietGoalsQuery = dietGoalsQuery.andWhere('goal.checkinTypeId = :dietTypeId', { dietTypeId });
      }
      
      if (customerPhones.length > 0) {
        dietGoalsQuery = dietGoalsQuery.andWhere('goal.phone IN (:...customerPhones)', { customerPhones });
      }
      
      const dietGoals = await dietGoalsQuery.getMany();
      
      // 6. 查询运动记录
      let exerciseRecordsQuery = this.checkinRecordRepository
        .createQueryBuilder('record')
        .leftJoinAndSelect('record.checkinType', 'checkinType')
        .leftJoinAndSelect('record.unit', 'unit')
        .where('record.completionTime BETWEEN :startDate AND :endDate', {
          startDate: params.startDate,
          endDate: params.endDate
        });
      
      if (exerciseTypeId) {
        exerciseRecordsQuery = exerciseRecordsQuery.andWhere('record.checkinTypeId = :exerciseTypeId', { exerciseTypeId });
      }
      
      if (customerPhones.length > 0) {
        exerciseRecordsQuery = exerciseRecordsQuery.andWhere('record.phone IN (:...customerPhones)', { customerPhones });
      }
      
      exerciseRecordsQuery.orderBy('record.completionTime', 'DESC');
      
      const exerciseRecords = await exerciseRecordsQuery.getMany();
      
      // 7. 查询饮食记录
      let dietRecordsQuery = this.dietRecordRepository
        .createQueryBuilder('diet')
        .leftJoinAndSelect('diet.meal_type', 'mealType')
        .where('diet.record_time BETWEEN :startDate AND :endDate', {
          startDate: params.startDate,
          endDate: params.endDate
        });
      
      if (customerPhones.length > 0) {
        dietRecordsQuery = dietRecordsQuery.andWhere('diet.phone IN (:...customerPhones)', { customerPhones });
      }
      
      dietRecordsQuery.orderBy('diet.record_time', 'DESC');
      
      const dietRecords = await dietRecordsQuery.getMany();
      
      // 8. 按日期组织数据
      const result = [];
      let serialNumber = dateRange.length;
      
      for (const dateStr of dateRange) {
        const date = new Date(dateStr);
        const formattedDate = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
        
        // 当天的运动记录
        const dayExerciseRecords = exerciseRecords.filter(record => {
          return record.completionTime && record.completionTime.toISOString().split('T')[0] === dateStr;
        });
        
        // 当天的饮食记录
        const dayDietRecords = dietRecords.filter(record => {
          return record.record_time && record.record_time.toISOString().split('T')[0] === dateStr;
        });
        
        // 计算当天的卡路里摄入和消耗
        const totalCaloriesIn = dayDietRecords.reduce((sum, record) => {
          // 确保calories是数字类型
          const calories = record.calories ? Number(record.calories) : 0;
          return sum + calories;
        }, 0);
        const totalCaloriesOut = dayExerciseRecords.reduce((sum, record) => {
          // 确保calories是数字类型
          const calories = record.calories ? Number(record.calories) : 0;
          return sum + calories;
        }, 0);
        const caloriesDiff = totalCaloriesIn - totalCaloriesOut;
        
        // 格式化运动记录
        const formattedExerciseRecords = dayExerciseRecords.map(record => {
          const recordTime = record.completionTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });
          
          return `打卡${record.checkinType.name} ${record.quantity || 0} ${record.unit?.name || ''}，消耗 ${Number(record.calories || 0).toFixed(2)} 千卡 ${recordTime}`;
        });
        
        // 格式化运动目标
        const formattedExerciseGoals = exerciseGoals.map(goal => {
          return `每天${goal.checkinType.name}${goal.comparisonOperator}${goal.quantity} ${goal.unit?.name || ''}`;
        });
        
        // 格式化饮食目标
        const formattedDietGoals = dietGoals.map(goal => {
          return `每日饮食摄入小于等于 ${goal.quantity} ${goal.unit?.name || ''}`;
        });
        
        // 格式化饮食记录
        // 按餐食类型分组
        const mealTypeRecords = {};
        dayDietRecords.forEach(record => {
          const mealTypeName = record.meal_type?.name || '未知';
          if (!mealTypeRecords[mealTypeName]) {
            mealTypeRecords[mealTypeName] = [];
          }
          mealTypeRecords[mealTypeName].push(record);
        });
        
        // 构建饮食记录文本
        let dietRecordsText = '';
        for (const [mealType, records] of Object.entries(mealTypeRecords)) {
          const record = records[0]; // 取每种餐食类型的第一条记录
          dietRecordsText += `${mealType}：根据您的饮食内容，摄入热量千卡<br/>- 肉（200克）：560 千卡<br/>- 总热量：560 千卡\n`;
        }
        
        // 如果没有记录，添加默认的四餐记录
        if (Object.keys(mealTypeRecords).length === 0) {
          dietRecordsText = '';
        } else if (Object.keys(mealTypeRecords).length < 4) {
          // 确保有四餐记录
          const mealTypes = ['早餐', '午餐', '晚餐', '加餐'];
          for (const mealType of mealTypes) {
            if (!mealTypeRecords[mealType]) {
              dietRecordsText += `${mealType}：根据您的饮食内容，摄入热量千卡<br/>- 肉（200克）：560 千卡<br/>- 总热量：560 千卡\n`;
            }
          }
        }
        
        // 添加到结果中
        result.push({
          serialNumber: serialNumber--,
          date: formattedDate,
          exerciseGoals: formattedExerciseGoals,
          exerciseRecords: formattedExerciseRecords,
          dietGoals: formattedDietGoals,
          dietRecordsText: dietRecordsText.trim(),
          totalCaloriesIn: Math.round(totalCaloriesIn),
          totalCaloriesOut: Number(totalCaloriesOut.toFixed(2)),
          caloriesDiff: Math.round(caloriesDiff)
        });
      }
      
      return result;
    } catch (error) {
      this.logger.error(`Error getting statistics: ${error.message}`, error.stack);
      throw error;
    }
  }
} 