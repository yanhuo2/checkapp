import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { Customer } from '../customer/entities/customer.entity';
import { HealthRecordService } from '../health-record/health-record.service';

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
    private readonly healthRecordService: HealthRecordService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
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

  /**
   * 通过手机号码获取客户ID
   * @param phone 手机号码
   * @returns 客户ID
   */
  async getCustomerIdByPhone(phone: string): Promise<number | null> {
    try {
      const query = `
        SELECT c.ID as customer_id
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        LIMIT 1
      `;
      
      const result = await this.customerRepository.query(query, [phone]);
      
      if (result && result.length > 0) {
        return result[0].customer_id;
      }
      
      return null;
    } catch (error) {
      this.logger.error(`通过手机号码获取客户ID失败: ${error.message}`, error.stack);
      return null;
    }
  }

  /**
   * 生成健康管理方案
   * @param customerId 客户ID
   * @param planType 方案类型
   * @returns 健康管理方案
   */
  async generateHealthPlan(customerId: number, planType: string): Promise<any> {
    try {
      this.logger.log(`开始为客户 ${customerId} 生成 ${planType} 健康管理方案`);

      // 1. 获取客户的完整健康档案
      const healthRecord = await this.healthRecordService.getHealthRecord(
        null, // customerNumber
        null, // name
        customerId, // customerId
        null, // orderId
        {
          includeBasicInfo: true,
          includeMedicalHistory: true,
          includeMedication: true,
          includeLifestyle: true,
          includePhysicalExam: true,
          includeExam: true,
          includeSurvey: true,
          includeSummaries: true,
        }
      );

      // 2. 构建发送给 Dify 的提示词
      const prompt = this.buildHealthPlanPrompt(healthRecord, planType);

      // 3. 调用 Dify API 生成健康管理方案
      const healthPlan = await this.callDifyAPI(prompt);

      // 4. 构建响应数据
      const response = {
        success: true,
        message: '健康管理方案生成成功',
        data: {
          customerId,
          planType,
          healthPlan,
          generatedAt: new Date().toISOString(),
        },
      };

      this.logger.log(`客户 ${customerId} 的 ${planType} 健康管理方案生成成功`);
      return response;

    } catch (error) {
      this.logger.error(`生成健康管理方案失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 构建健康管理方案提示词
   * @param healthRecord 健康档案数据
   * @param planType 方案类型
   * @returns 提示词字符串
   */
  private buildHealthPlanPrompt(healthRecord: any, planType: string): string {
    const { basicInfo, medicalHistory, medication, lifestyle, physicalExam, exam, survey, summaries } = healthRecord;

    let prompt = `请根据以下客户健康档案信息，生成一份专业的${planType}健康管理方案。\n\n`;

    // 基本信息
    if (basicInfo) {
      prompt += `客户基本信息：\n`;
      prompt += `- 姓名：${basicInfo.name || '未知'}\n`;
      prompt += `- 性别：${basicInfo.gender || '未知'}\n`;
      prompt += `- 年龄：${basicInfo.birthday ? this.calculateAge(basicInfo.birthday) : '未知'}岁\n`;
      prompt += `- 血型：${basicInfo.bloodType || '未知'}\n`;
      prompt += `- 职业：${basicInfo.occupation || '未知'}\n\n`;
    }

    // 既往病史
    if (medicalHistory && medicalHistory.length > 0) {
      prompt += `既往病史：\n`;
      medicalHistory.forEach((history: any, index: number) => {
        prompt += `- ${index + 1}. ${history.disease_name || '未知疾病'}（${history.diagnosis_date || '未知日期'}）\n`;
        if (history.treatment_method) {
          prompt += `  治疗方式：${history.treatment_method}\n`;
        }
        if (history.current_status) {
          prompt += `  当前状态：${history.current_status}\n`;
        }
      });
      prompt += '\n';
    }

    // 用药信息
    if (medication && medication.length > 0) {
      prompt += `当前用药：\n`;
      medication.forEach((med: any, index: number) => {
        prompt += `- ${index + 1}. ${med.medication_name || '未知药物'}\n`;
        if (med.dosage) {
          prompt += `  剂量：${med.dosage}\n`;
        }
        if (med.frequency) {
          prompt += `  频次：${med.frequency}\n`;
        }
        if (med.start_date) {
          prompt += `  开始时间：${med.start_date}\n`;
        }
      });
      prompt += '\n';
    }

    // 生活方式
    if (lifestyle && lifestyle.length > 0) {
      prompt += `生活方式：\n`;
      lifestyle.forEach((life: any, index: number) => {
        prompt += `- ${index + 1}. ${life.lifestyle_type || '未知类型'}\n`;
        if (life.description) {
          prompt += `  描述：${life.description}\n`;
        }
        if (life.frequency) {
          prompt += `  频率：${life.frequency}\n`;
        }
      });
      prompt += '\n';
    }

    // 体检记录
    if (physicalExam && physicalExam.length > 0) {
      prompt += `体检记录：\n`;
      physicalExam.forEach((exam: any, index: number) => {
        prompt += `- ${index + 1}. 体检日期：${exam.exam_date || '未知'}\n`;
        if (exam.height) {
          prompt += `  身高：${exam.height}cm\n`;
        }
        if (exam.weight) {
          prompt += `  体重：${exam.weight}kg\n`;
        }
        if (exam.bmi) {
          prompt += `  BMI：${exam.bmi}\n`;
        }
        if (exam.blood_pressure) {
          prompt += `  血压：${exam.blood_pressure}\n`;
        }
      });
      prompt += '\n';
    }

    // 检查项目
    if (exam && exam.length > 0) {
      prompt += `检查项目：\n`;
      exam.forEach((item: any, index: number) => {
        prompt += `- ${index + 1}. ${item.exam_name || '未知项目'}\n`;
        if (item.result) {
          prompt += `  结果：${item.result}\n`;
        }
        if (item.reference_range) {
          prompt += `  参考范围：${item.reference_range}\n`;
        }
        if (item.is_abnormal !== undefined) {
          prompt += `  是否异常：${item.is_abnormal ? '是' : '否'}\n`;
        }
      });
      prompt += '\n';
    }

    // 问卷信息
    if (survey && survey.length > 0) {
      prompt += `问卷信息：\n`;
      survey.forEach((item: any, index: number) => {
        prompt += `- ${index + 1}. ${item.question || '未知问题'}\n`;
        if (item.answer) {
          prompt += `  答案：${item.answer}\n`;
        }
      });
      prompt += '\n';
    }

    // 阳性小结
    if (summaries && summaries.length > 0) {
      prompt += `阳性小结：\n`;
      summaries.forEach((summary: any, index: number) => {
        prompt += `- ${index + 1}. ${summary.summary_content || '未知内容'}\n`;
        if (summary.risk_level) {
          prompt += `  风险等级：${summary.risk_level}\n`;
        }
      });
      prompt += '\n';
    }

    // 方案要求
    prompt += `请基于以上信息，生成一份详细的${planType}健康管理方案，包括：\n`;
    prompt += `1. 风险评估：根据客户健康状况评估${planType}相关风险\n`;
    prompt += `2. 预防措施：针对性的预防建议和措施\n`;
    prompt += `3. 生活方式建议：饮食、运动、作息等具体建议\n`;
    prompt += `4. 监测指标：需要定期监测的健康指标\n`;
    prompt += `5. 复查建议：建议的复查时间和项目\n`;
    prompt += `6. 注意事项：特别需要注意的健康事项\n\n`;
    prompt += `请用专业但易懂的语言描述，确保客户能够理解和执行。`;

    return prompt;
  }

  /**
   * 调用 Dify API 生成健康管理方案
   * @param prompt 提示词
   * @returns 生成的健康管理方案
   */
  private async callDifyAPI(prompt: string): Promise<any> {
    try {
      // 这里应该调用实际的 Dify API
      // 目前返回模拟数据，实际使用时需要替换为真实的 API 调用
      this.logger.log('调用 Dify API 生成健康管理方案');
      
      // 模拟 API 调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 返回模拟的健康管理方案
      return {
        riskAssessment: '基于客户健康状况的${planType}风险评估',
        preventionMeasures: '针对性的预防建议和措施',
        lifestyleRecommendations: '饮食、运动、作息等具体建议',
        monitoringIndicators: '需要定期监测的健康指标',
        followUpRecommendations: '建议的复查时间和项目',
        precautions: '特别需要注意的健康事项'
      };
      
      // 实际使用时，应该这样调用：
      /*
      const response = await this.httpService.post(
        'https://api.dify.ai/v1/chat-messages',
        {
          inputs: {},
          query: prompt,
          response_mode: 'blocking',
          user: 'system'
        },
        {
          headers: {
            'Authorization': `Bearer ${this.configService.get('DIFY_API_KEY')}`,
            'Content-Type': 'application/json'
          }
        }
      ).toPromise();
      
      return response.data.answer;
      */
      
    } catch (error) {
      this.logger.error(`调用 Dify API 失败: ${error.message}`, error.stack);
      throw new Error(`AI 服务调用失败: ${error.message}`);
    }
  }

  /**
   * 计算年龄
   * @param birthday 生日
   * @returns 年龄
   */
  private calculateAge(birthday: string): number {
    const birthDate = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}
