import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class HealthSummaryService {
  private readonly logger = new Logger(HealthSummaryService.name);

  constructor(
    @InjectRepository(CheckinRecord)
    private readonly checkinRecordRepository: Repository<CheckinRecord>,
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async getDailySummary(phone: string, date: string): Promise<any> {
    try {
      // 1. 获取饮食总摄入
      const dietaryIntake = await this.getDietaryIntake(phone, date);
      
      // 2. 获取运动总消耗
      const exerciseConsumption = await this.getExerciseConsumption(phone, date);
      
      // 3. 获取还可摄入饮食
      const remainingIntake = await this.getRemainingIntake(phone, date);
      
      // 4. 获取运动打卡记录
      const exerciseRecords = await this.getExerciseRecords(phone, date);
      
      // 5. 获取饮食打卡记录
      const dietaryRecords = await this.getDietaryRecords(phone, date);
      
      // 6. 获取体重信息
      const weightInfo = await this.getWeightInfo(phone);

      return {
        dietary_intake: dietaryIntake,
        exercise_consumption: exerciseConsumption,
        remaining_intake: remainingIntake,
        exercise_records: exerciseRecords,
        dietary_records: dietaryRecords,
        weight_info: weightInfo
      };
    } catch (error) {
      this.logger.error(`Error getting daily summary: ${error.message}`);
      throw error;
    }
  }

  private async getDietaryIntake(phone: string, date: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(calories), 0) as total_intake
      FROM Diet_Record
      WHERE phone = ?
      AND DATE(record_time) = ?
    `;
    const result = await this.customerRepository.query(query, [phone, date]);
    return result[0]?.total_intake || 0;
  }

  private async getExerciseConsumption(phone: string, date: string): Promise<number> {
    const query = `
      SELECT 
        SUM(cr.Quantity * ct.Met * 60 * 0.0175 * 
          (SELECT weight FROM Physical_Exam_Record 
           WHERE customer_id = cr.customer_id 
           ORDER BY exam_date DESC LIMIT 1)
        ) as total_calories
      FROM Checkin_Record cr
      JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
      WHERE cr.phone = ?
      AND DATE(cr.Completion_Time) = ?
      AND ct.Met IS NOT NULL
    `;
    const result = await this.checkinRecordRepository.query(query, [phone, date]);
    return Math.round(result[0]?.total_calories || 0);
  }

  private async getRemainingIntake(phone: string, date: string): Promise<number> {
    const query = `
      SELECT 
        (SELECT SUM(cg.Quantity) 
         FROM Checkin_Goal cg
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         WHERE cg.phone = ? 
         AND ct.Name LIKE '%饮食%') - 
        (SELECT COALESCE(SUM(cr.Quantity), 0)
         FROM Checkin_Record cr
         JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
         WHERE cr.phone = ?
         AND DATE(cr.Completion_Time) = ?
         AND ct.Name LIKE '%饮食%') as remaining
    `;
    const result = await this.checkinRecordRepository.query(query, [phone, phone, date]);
    return result[0]?.remaining || 0;
  }

  private async getExerciseRecords(phone: string, date: string): Promise<any[]> {
    const query = `
      SELECT 
        cr.ID,
        ct.Name as exercise_name,
        ct.Icon as icon,
        cr.Quantity as duration,
        ct.Met,
        ROUND(cr.Quantity * ct.Met * 60 * 0.0175 * 
          (SELECT weight FROM Physical_Exam_Record 
           WHERE customer_id = cr.customer_id 
           ORDER BY exam_date DESC LIMIT 1)
        ) as calories_burned,
        CASE 
          WHEN cr.Quantity >= cg.Quantity THEN true 
          ELSE false 
        END as is_completed
      FROM Checkin_Record cr
      JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
      LEFT JOIN Checkin_Goal cg ON cr.Checkin_Type_ID = cg.Checkin_Type_ID 
        AND cr.phone = cg.phone
      WHERE cr.phone = ?
      AND DATE(cr.Completion_Time) = ?
      AND ct.Met IS NOT NULL
      ORDER BY cr.Completion_Time DESC
    `;
    return this.checkinRecordRepository.query(query, [phone, date]);
  }

  private async getDietaryRecords(phone: string, date: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          dr.id as ID,
          mt.name as dietary_type,
          mt.id as dietary_type_id,
          dr.calories,
          dr.description as content,
          dr.record_time,
          mt.icon
        FROM Diet_Record dr
        JOIN Meal_Type mt ON dr.meal_type_id = mt.id
        WHERE dr.phone = ?
        AND DATE(dr.record_time) = ?
        ORDER BY dr.record_time DESC
      `;
      const records = await this.customerRepository.query(query, [phone, date]);
      this.logger.debug(`Retrieved ${records.length} dietary records for phone ${phone} on date ${date}`);
      return records;
    } catch (error) {
      this.logger.error(`Error getting dietary records: ${error.message}`, {
        phone,
        date,
        error: error.stack
      });
      throw error;
    }
  }

  private async getWeightInfo(phone: string): Promise<any> {
    const query = `
      SELECT 
        (SELECT weight 
         FROM Physical_Exam_Record 
         WHERE customer_id = (SELECT customer_id FROM Customer WHERE phone = ?)
         ORDER BY exam_date ASC 
         LIMIT 1) as initial_weight,
        (SELECT weight 
         FROM Physical_Exam_Record 
         WHERE customer_id = (SELECT customer_id FROM Customer WHERE phone = ?)
         ORDER BY exam_date DESC 
         LIMIT 1) as current_weight
    `;
    const result = await this.customerRepository.query(query, [phone, phone]);
    const initialWeight = result[0]?.initial_weight || 0;
    const currentWeight = result[0]?.current_weight || 0;
    
    return {
      initial_weight: initialWeight,
      current_weight: currentWeight,
      weight_lost: Math.max(0, initialWeight - currentWeight)
    };
  }
} 