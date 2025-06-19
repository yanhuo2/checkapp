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
      const exerciseConsumption = await this.getExerciseConsumption(
        phone,
        date,
      );

      // 3. 获取还可摄入饮食
      const remainingIntake = await this.getRemainingIntake(phone, date);

      // 4. 获取运动打卡记录
      const exerciseRecords = await this.getExerciseRecords(phone, date);

      // 5. 获取饮食打卡目标和记录
      const dietaryGoals = await this.getDietaryGoals(phone, date);

      // 6. 获取体重信息
      const weightInfo = await this.getWeightInfo(phone);

      return {
        dietary_intake: dietaryIntake,
        exercise_consumption: exerciseConsumption,
        remaining_intake: remainingIntake,
        exercise_records: exerciseRecords,
        dietary_goals: dietaryGoals,
        weight_info: weightInfo,
      };
    } catch (error) {
      this.logger.error(`Error getting daily summary: ${error.message}`);
      throw error;
    }
  }

  private async getDietaryIntake(phone: string, date: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(dr.calories), 0) as total_intake
      FROM Diet_Record dr
      JOIN Customer c ON dr.Customer_ID = c.ID
      JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
      WHERE cp.Phone = ?
      AND DATE(dr.record_time) = ?
    `;
    const result = await this.customerRepository.query(query, [phone, date]);
    return result[0]?.total_intake || 0;
  }

  private async getExerciseConsumption(
    phone: string,
    date: string,
  ): Promise<number> {
    try {
      // 1. 首先尝试获取已有的卡路里消耗记录
      const caloriesQuery = `
        SELECT COALESCE(SUM(cr.calories), 0) as total_calories
        FROM Checkin_Record cr
        JOIN Customer c ON cr.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        AND DATE(cr.Completion_Time) = ?
      `;
      const caloriesResult = await this.checkinRecordRepository.query(caloriesQuery, [
        phone,
        date,
      ]);
      
      const existingCalories = caloriesResult[0]?.total_calories || 0;
      
      // 如果有卡路里消耗记录并且不为0，直接返回
      if (existingCalories > 0) {
        return existingCalories;
      }
      
      // 2. 如果没有卡路里记录或为0，手动计算
      // 获取没有卡路里值的运动记录
      const recordsQuery = `
        SELECT 
          cr.ID,
          cr.Customer_ID,
          cr.Checkin_Type_ID,
          cr.Quantity,
          cr.Unit_ID,
          cr.Completion_Time,
          ct.Met
        FROM Checkin_Record cr
        JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
        JOIN Customer c ON cr.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        AND DATE(cr.Completion_Time) = ?
        AND (cr.calories IS NULL OR cr.calories = 0)
        AND ct.Met IS NOT NULL
      `;
      
      const recordsResult = await this.checkinRecordRepository.query(recordsQuery, [
        phone,
        date,
      ]);
      
      let calculatedCalories = 0;
      
      // 如果有需要计算的记录
      if (recordsResult && recordsResult.length > 0) {
        // 获取用户最新的体重记录
        const weightQuery = `
          SELECT weight 
          FROM Physical_Exam_Record 
          WHERE Customer_ID = ?
          ORDER BY exam_date DESC 
          LIMIT 1
        `;
        
        const weightResult = await this.customerRepository.query(
          weightQuery,
          [recordsResult[0].Customer_ID],
        );
        
        const weight = weightResult[0]?.weight || 60; // 如果没有体重记录，默认使用60kg
        
        // 计算每条记录的卡路里消耗并更新
        for (const record of recordsResult) {
          // 如果有Met值和Quantity，计算卡路里
          if (record.Met && record.Quantity) {
            // 将时间从分钟转换为小时（假设Quantity是以分钟为单位）
            const hours = record.Quantity / 60;
            // 卡路里计算公式：MET × 体重 × 时间
            const calories = record.Met * weight * hours;
            calculatedCalories += calories;
            
            // 更新记录中的卡路里值
            await this.checkinRecordRepository.query(
              `UPDATE Checkin_Record SET calories = ? WHERE ID = ?`,
              [calories, record.ID],
            );
          }
        }
      }
      
      // 返回已有的卡路里消耗加上新计算的卡路里消耗
      return existingCalories + calculatedCalories;
    } catch (error) {
      this.logger.error(`Error calculating exercise consumption: ${error.message}`, error.stack);
      return 0; // 出错时返回0
    }
  }

  private async getRemainingIntake(
    phone: string,
    date: string,
  ): Promise<number> {
    const query = `
      SELECT 
        (SELECT COALESCE(SUM(cg.Quantity), 0)
         FROM Checkin_Goal cg
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         JOIN Customer c ON cg.Customer_ID = c.ID
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? 
         AND ct.Name LIKE '%饮食%') - 
        (SELECT COALESCE(SUM(dr.calories), 0)
         FROM Diet_Record dr
         JOIN Customer c ON dr.Customer_ID = c.ID
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ?
         AND DATE(dr.record_time) = ?) as remaining
    `;
    const result = await this.checkinRecordRepository.query(query, [
      phone,
      phone,
      date,
    ]);
    return result[0]?.remaining || 0;
  }

  private async getExerciseRecords(
    phone: string,
    date: string,
  ): Promise<any[]> {
    const query = `
      SELECT 
        cg.ID,
        ct.ID as exercise_type_id,
        ct.Name as exercise_name,
        ct.Icon as icon,
        cg.Quantity as target_quantity,
        cu.ID as target_unit_id,
        cu.Name as target_unit_name,
        COALESCE(
          (SELECT SUM(cr.Quantity)
           FROM Checkin_Record cr
           JOIN Customer c2 ON cr.Customer_ID = c2.ID
           JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
           WHERE cp2.Phone = ? 
           AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
           AND DATE(cr.Completion_Time) = ?),
          0
        ) as daily_total_quantity,
        COALESCE(
          (SELECT SUM(cr.calories)
           FROM Checkin_Record cr
           JOIN Customer c2 ON cr.Customer_ID = c2.ID
           JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
           WHERE cp2.Phone = ? 
           AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
           AND DATE(cr.Completion_Time) = ?),
          0
        ) as calories_burned,
        CASE 
          WHEN (
            SELECT COALESCE(SUM(cr.Quantity), 0)
            FROM Checkin_Record cr
            JOIN Customer c2 ON cr.Customer_ID = c2.ID
            JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
            WHERE cp2.Phone = ? 
            AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
            AND DATE(cr.Completion_Time) = ?
          ) >= cg.Quantity THEN true 
          ELSE false 
        END as is_completed
      FROM Checkin_Goal cg
      JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
      JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
      JOIN Customer c ON cg.Customer_ID = c.ID
      JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
      WHERE cp.Phone = ?
      AND ct.Met IS NOT NULL
      ORDER BY cg.ID ASC
    `;
    return this.checkinRecordRepository.query(query, [phone, date, phone, date, phone, date, phone]);
  }

  private async getDietaryGoals(phone: string, date: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          cg.ID,
          ct.Name as dietary_type,
          ct.ID as Checkin_Type_ID,
          cg.Quantity as target_quantity,
          cu.Name as target_unit_name,
          cg.comparison_operator,
          ci.Name as interval_name,
          ct.Icon as icon,
          COALESCE(
            JSON_ARRAYAGG(
              CASE WHEN dr.id IS NOT NULL THEN
                JSON_OBJECT(
                  'id', dr.id,
                  'calories', dr.calories,
                  'description', dr.description,
                  'record_time', DATE_FORMAT(dr.record_time, '%Y-%m-%d %H:%i:%s')
                )
              ELSE NULL END
            ),
            '[]'
          ) as diet_records,
          -- 饮食打卡完成状态
          CASE 
            WHEN cg.comparison_operator = '=' THEN 
              COALESCE(
                (SELECT SUM(dr2.calories)
                 FROM Diet_Record dr2
                 JOIN Customer c2 ON dr2.Customer_ID = c2.ID
                 JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                 WHERE cp2.Phone = ?
                 AND DATE(dr2.record_time) = ?),
                0
              ) = cg.Quantity
            WHEN cg.comparison_operator = '>=' THEN 
              COALESCE(
                (SELECT SUM(dr2.calories)
                 FROM Diet_Record dr2
                 JOIN Customer c2 ON dr2.Customer_ID = c2.ID
                 JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                 WHERE cp2.Phone = ?
                 AND DATE(dr2.record_time) = ?),
                0
              ) >= cg.Quantity
            WHEN cg.comparison_operator = '<=' THEN 
              COALESCE(
                (SELECT SUM(dr2.calories)
                 FROM Diet_Record dr2
                 JOIN Customer c2 ON dr2.Customer_ID = c2.ID
                 JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                 WHERE cp2.Phone = ?
                 AND DATE(dr2.record_time) = ?),
                0
              ) <= cg.Quantity
            ELSE false
          END as is_completed
        FROM Checkin_Goal cg
        JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
        JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
        JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
        JOIN Customer c ON cg.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Diet_Record dr ON dr.meal_type_id = ct.ID 
          AND dr.Customer_ID = c.ID
          AND DATE(dr.record_time) = ?
        WHERE cp.Phone = ?
        AND ct.Name LIKE '%饮食%'
        GROUP BY cg.ID, ct.Name, ct.ID, cg.Quantity, cu.Name, cg.comparison_operator, ci.Name, ct.Icon
        ORDER BY cg.ID ASC
      `;
      const goals = await this.customerRepository.query(query, [
        phone,
        date,
        phone,
        date,
        phone,
        date,
        date,
        phone,
      ]);

      // 处理diet_records字段，将JSON字符串转换为数组
      return goals.map((goal) => {
        let parsedRecords = [];
        if (goal.diet_records) {
          try {
            // 检查是否是[object Object]字符串
            if (goal.diet_records === '[object Object]') {
              parsedRecords = [];
            } else {
              parsedRecords = JSON.parse(goal.diet_records);
            }
          } catch (e) {
            this.logger.warn(
              `Failed to parse diet_records for goal ${goal.ID}: ${e.message}`,
            );
          }
        }
        return {
          ...goal,
          diet_records: parsedRecords,
        };
      });
    } catch (error) {
      this.logger.error(`Error getting dietary goals: ${error.message}`, {
        phone,
        date,
        error: error.stack,
      });
      throw error;
    }
  }

  private async getWeightInfo(phone: string): Promise<any> {
    const query = `
      SELECT 
        (SELECT weight 
         FROM Physical_Exam_Record per
         JOIN Customer c ON per.Customer_ID = c.ID 
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? AND per.weight IS NOT NULL AND per.weight > 0
         ORDER BY exam_date ASC 
         LIMIT 1) as initial_weight,
        (SELECT weight 
         FROM Physical_Exam_Record per
         JOIN Customer c ON per.Customer_ID = c.ID 
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? AND per.weight IS NOT NULL AND per.weight > 0
         ORDER BY exam_date DESC 
         LIMIT 1) as current_weight,
        (SELECT height 
         FROM Physical_Exam_Record per
         JOIN Customer c ON per.Customer_ID = c.ID 
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? AND per.height IS NOT NULL AND per.height > 0
         ORDER BY exam_date DESC 
         LIMIT 1) as height,
        (SELECT target_weight 
         FROM Weight_Target wt
         JOIN Customer c ON wt.Customer_ID = c.ID 
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? AND wt.target_weight IS NOT NULL AND wt.target_weight > 0) as target_weight,
        (SELECT DATE_FORMAT(target_date, '%Y-%m-%d') 
         FROM Weight_Target wt
         JOIN Customer c ON wt.Customer_ID = c.ID 
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         WHERE cp.Phone = ? AND wt.target_date IS NOT NULL) as target_date
    `;
    const result = await this.customerRepository.query(query, [
      phone,
      phone,
      phone,
      phone,
      phone,
    ]);
    const initialWeight = result[0]?.initial_weight || 0;
    const currentWeight = result[0]?.current_weight || 0;
    const height = result[0]?.height || 0;
    const targetWeight = result[0]?.target_weight;
    const targetDate = result[0]?.target_date;

    // 计算标准体重范围
    let standardWeightRange = null;
    if (height > 0) {
      const heightInMeters = height / 100; // 转换为米
      const minWeight = +(18.5 * heightInMeters * heightInMeters).toFixed(1);
      const maxWeight = +(24.9 * heightInMeters * heightInMeters).toFixed(1);
      standardWeightRange = `${minWeight}-${maxWeight}`;
    }

    // 计算剩余天数
    let daysRemaining = null;
    if (targetDate) {
      const targetDateObj = new Date(targetDate);
      const now = new Date();
      const timeDiff = targetDateObj.getTime() - now.getTime();
      daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
    }

    return {
      initial_weight: initialWeight,
      current_weight: currentWeight,
      weight_lost: Math.max(0, initialWeight - currentWeight),
      standard_weight_range: standardWeightRange,
      target_weight: targetWeight,
      target_date: targetDate,
      days_remaining: daysRemaining,
    };
  }

  async getMonthlyStats(phone: string, month: string): Promise<any[]> {
    const query = `
      WITH RECURSIVE DateRange AS (
        SELECT DATE(CONCAT(?, '-01')) as date
        UNION ALL
        SELECT date + INTERVAL 1 DAY
        FROM DateRange
        WHERE date < LAST_DAY(DATE(CONCAT(?, '-01')))
      ),
      DailyStats AS (
        SELECT 
          d.date,
          -- 运动打卡完成情况
          CASE 
            WHEN COUNT(DISTINCT cg.ID) = SUM(
              CASE 
                WHEN ct.Met IS NOT NULL AND (
                  CASE cg.comparison_operator
                    WHEN '=' THEN COALESCE(
                      (SELECT SUM(cr.Quantity)
                       FROM Checkin_Record cr
                       JOIN Customer c2 ON cr.Customer_ID = c2.ID
                       JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                       WHERE cp2.Phone = ?
                       AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
                       AND DATE(cr.Completion_Time) = d.date),
                      0
                    ) = cg.Quantity
                    WHEN '>=' THEN COALESCE(
                      (SELECT SUM(cr.Quantity)
                       FROM Checkin_Record cr
                       JOIN Customer c2 ON cr.Customer_ID = c2.ID
                       JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                       WHERE cp2.Phone = ?
                       AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
                       AND DATE(cr.Completion_Time) = d.date),
                      0
                    ) >= cg.Quantity
                    WHEN '<=' THEN COALESCE(
                      (SELECT SUM(cr.Quantity)
                       FROM Checkin_Record cr
                       JOIN Customer c2 ON cr.Customer_ID = c2.ID
                       JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
                       WHERE cp2.Phone = ?
                       AND cr.Checkin_Type_ID = cg.Checkin_Type_ID
                       AND DATE(cr.Completion_Time) = d.date),
                      0
                    ) <= cg.Quantity
                    ELSE 0
                  END
                ) THEN 1
                ELSE 0
              END
            ) THEN true
            ELSE false
          END as exercise_completed,
          
          -- 运动消耗卡路里
          COALESCE(
            (SELECT SUM(cr.calories)
             FROM Checkin_Record cr
             JOIN Customer c2 ON cr.Customer_ID = c2.ID
             JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
             WHERE cp2.Phone = ?
             AND DATE(cr.Completion_Time) = d.date),
            0
          ) as total_calories_burned,
          
          -- 饮食摄入目标
          COALESCE(
            (SELECT SUM(cg2.Quantity)
             FROM Checkin_Goal cg2
             JOIN Checkin_Type ct2 ON cg2.Checkin_Type_ID = ct2.ID
             JOIN Customer c2 ON cg2.Customer_ID = c2.ID
             JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
             WHERE cp2.Phone = ?
             AND ct2.Name LIKE '%饮食%'),
            0
          ) as dietary_goal,
          
          -- 饮食摄入卡路里
          COALESCE(
            (SELECT SUM(dr.calories)
             FROM Diet_Record dr
             JOIN Customer c2 ON dr.Customer_ID = c2.ID
             JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
             WHERE cp2.Phone = ?
             AND DATE(dr.record_time) = d.date),
            0
          ) as total_calories_intake,
          
          -- 饮食打卡完成情况
          CASE 
            WHEN COALESCE(
              (SELECT SUM(dr.calories)
               FROM Diet_Record dr
               JOIN Customer c2 ON dr.Customer_ID = c2.ID
               JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
               WHERE cp2.Phone = ?
               AND DATE(dr.record_time) = d.date),
              0
            ) <= COALESCE(
              (SELECT SUM(cg2.Quantity)
               FROM Checkin_Goal cg2
               JOIN Checkin_Type ct2 ON cg2.Checkin_Type_ID = ct2.ID
               JOIN Customer c2 ON cg2.Customer_ID = c2.ID
               JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
               WHERE cp2.Phone = ?
               AND ct2.Name LIKE '%饮食%'),
              0
            ) THEN true
            ELSE false
          END as diet_completed
        FROM DateRange d
        CROSS JOIN Checkin_Goal cg
        JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
        JOIN Customer c ON cg.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        AND ct.Met IS NOT NULL  -- 只统计运动类型的目标
        GROUP BY d.date
      )
      SELECT 
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        exercise_completed,
        total_calories_burned,
        dietary_goal,
        total_calories_intake,
        diet_completed
      FROM DailyStats
      ORDER BY date ASC
    `;

    return this.checkinRecordRepository.query(query, [
      month,
      month,
      phone,
      phone,
      phone,
      phone,
      phone,
      phone,
      phone,
      phone,
      phone,
    ]);
  }
}
