import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Advice } from '../advice/entities/advice.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);
  
  constructor(
    private dataSource: DataSource,
  ) {}

  // 获取总参与管理数
  async getTotalUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取总参与管理数: managementType=${managementType}`);
    
    try {
      // 原始查询
      let query = `
        SELECT COUNT(DISTINCT c.customer_id) as total
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL`;
      
      const params = [];
      
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const result = await this.dataSource.query(query, params);
      
      return result && result.length > 0 ? parseInt(result[0].total, 10) : 0;
    } catch (error) {
      this.logger.error(`获取总参与管理数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  // 获取周期内活跃人数
  async getActiveUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取周期内活跃人数: managementType=${managementType}`);
    
    try {
      // 1. 获取所有用户，不需要医生审核的健康建议
      const userQuery = `
        SELECT
          c.customer_id AS customer_id,
          c.phone AS phone,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        ${managementType && managementType !== 'all' ? 'WHERE a.Advice_Module_ID = ?' : ''}
        GROUP BY c.customer_id, c.phone`;
      
      const params = [];
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }
      
      const users = await this.dataSource.query(userQuery, params);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      // 获取当前日期作为结束日期
      const end = new Date();
      const endDateStr = end.toISOString().split('T')[0];
      
      // 获取一个月前的日期作为默认开始日期
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      const startDateStr = start.toISOString().split('T')[0];
      
      // 计算默认日期范围的天数差
      const daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      // 2. 计算每个用户的打卡率
      let activeUsers = 0;
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < start) {
          // 如果用户首次建议时间早于开始日期，存活天数就是选择的时间范围
          survivalDays = daysDiff;
        } else {
          // 如果用户首次建议时间晚于开始日期，存活天数是从首次建议到结束日期的天数
          survivalDays = Math.floor((end.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // 查询用户在时间范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        const checkinParams = [user.phone, startDateStr, endDateStr];
        const checkinResult = await this.dataSource.query(checkinQuery, checkinParams);
        const checkinDays = parseInt(checkinResult[0].checkin_days, 10);
        
        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;
        
        this.logger.debug(`用户 ${user.phone} 的打卡率: ${checkinRate.toFixed(2)} (${checkinDays}/${survivalDays})`);
        
        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          activeUsers++;
        }
      }
      
      this.logger.log(`周期内活跃人数: ${activeUsers}`);
      return activeUsers;
    } catch (error) {
      this.logger.error(`获取周期内活跃人数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  // 获取日活人数
  async getDailyActiveUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取日活人数: managementType=${managementType}`);
    
    try {
      // 计算前一天的日期
      const date = new Date();
      date.setDate(date.getDate() - 1);
      const previousDay = date.toISOString().split('T')[0];
      
      this.logger.log(`计算日期: ${previousDay}`);
      
      // 首先检查 Checkin_Record 表中是否有数据
      const checkRecordQuery = `SELECT COUNT(*) as total FROM Checkin_Record`;
      const recordCount = await this.dataSource.query(checkRecordQuery);
      this.logger.log(`Checkin_Record 表总记录数: ${recordCount[0].total}`);
      
      if (parseInt(recordCount[0].total) === 0) {
        this.logger.warn(`Checkin_Record 表中没有数据，日活人数为零`);
        return 0;
      }
      
      // 检查前一天是否有打卡记录
      const checkDateQuery = `SELECT COUNT(*) as count FROM Checkin_Record WHERE DATE(Completion_Time) = ?`;
      const dateCount = await this.dataSource.query(checkDateQuery, [previousDay]);
      this.logger.log(`${previousDay} 日期的打卡记录数: ${dateCount[0].count}`);
      
      if (parseInt(dateCount[0].count) === 0) {
        this.logger.warn(`${previousDay} 没有打卡记录，日活人数为零`);
        return 0;
      }
      
      // 检查 Customer 表和 Checkin_Record 表的关联
      const checkJoinQuery = `
        SELECT COUNT(*) as count 
        FROM Checkin_Record cr 
        INNER JOIN Customer c ON cr.phone = c.phone 
        WHERE DATE(cr.Completion_Time) = ?
      `;
      const joinCount = await this.dataSource.query(checkJoinQuery, [previousDay]);
      this.logger.log(`${previousDay} 日期的关联记录数: ${joinCount[0].count}`);
      
      // 查询前一天的打卡用户数，不需要医生审核的健康建议
      let query = `
        SELECT COUNT(DISTINCT cr.phone) as daily_active
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        WHERE DATE(cr.Completion_Time) = ?
      `;
      
      const params = [previousDay];
      
      // 如果指定了管理类型，需要关联到 Advice 表进行筛选
      if (managementType && managementType !== 'all') {
        query = `
          SELECT COUNT(DISTINCT cr.phone) as daily_active
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.customer_id = o.UserID
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_Module_ID = ?
        `;
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const result = await this.dataSource.query(query, params);
      const dailyActive = result && result.length > 0 ? parseInt(result[0].daily_active, 10) : 0;
      
      this.logger.log(`日活人数: ${dailyActive}`);
      return dailyActive;
    } catch (error) {
      this.logger.error(`获取日活人数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  // 获取性别分布
  async getGenderDistribution(managementType?: string): Promise<any[]> {
    this.logger.log(`获取性别分布: managementType=${managementType}`);
    
    try {
      // 使用与 getTotalUsers 完全相同的条件查询性别分布
      let query = `
        SELECT 
          c.gender AS original_gender,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          COUNT(DISTINCT c.customer_id) AS count
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
      `;
      
      const params = [];
      
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
      query += ' GROUP BY c.gender';
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const rows = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(rows)}`);
      
      // 确保返回结果包含男性和女性
      const result = [
        { gender: 'M', count: 0 },
        { gender: 'F', count: 0 },
      ];
      
      // 处理查询结果
      rows.forEach(row => {
        if (row.gender === 'M' || row.original_gender === '男') {
          result[0].count = parseInt(row.count, 10);
        } else if (row.gender === 'F' || row.original_gender === '女') {
          result[1].count = parseInt(row.count, 10);
        }
      });
      
      // 验证总和是否与总参与管理数一致
      const totalFromGender = result[0].count + result[1].count;
      this.logger.log(`性别分布总和: ${totalFromGender}`);
      
      return result;
    } catch (error) {
      this.logger.error(`获取性别分布失败: ${error.message}`, error.stack);
      return [
        { gender: 'M', count: 0 },
        { gender: 'F', count: 0 },
      ];
    }
  }

  // 获取总参与管理用户详情
  async getTotalUserDetails(managementType?: string): Promise<any[]> {
    this.logger.log(`获取总参与管理用户详情: managementType=${managementType}`);
    
    try {
      // 使用与 getTotalUsers 完全相同的条件查询用户详情，但添加更多信息
      let query = `
        WITH LatestAdvice AS (
          SELECT 
            a.OrderID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT 
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE la.Advice_User_ID IS NOT NULL
      `;
      
      const params = [];
      
      if (managementType && managementType !== 'all') {
        query += ' AND la.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
      query += ' LIMIT 50';
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个用户详情`);
      
      return users;
    } catch (error) {
      this.logger.error(`获取总参与管理用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取活跃用户详情
  async getActiveUserDetails(managementType?: string): Promise<any[]> {
    this.logger.log(`获取活跃用户详情: managementType=${managementType}`);
    
    try {
      // 1. 获取所有用户，不需要医生审核的健康建议
      const userQuery = `
        WITH LatestAdvice AS (
          SELECT 
            a.OrderID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT
          c.customer_id AS customer_id,
          c.name AS name,
          c.phone AS phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        ${managementType && managementType !== 'all' ? 'WHERE la.Advice_Module_ID = ?' : ''}
        GROUP BY c.customer_id, c.name, c.phone, gender, age, module_name, manager_name, doctor_name`;
      
      const params = [];
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }
      
      const users = await this.dataSource.query(userQuery, params);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      // 获取当前日期作为结束日期
      const end = new Date();
      const endDateStr = end.toISOString().split('T')[0];
      
      // 获取一个月前的日期作为默认开始日期
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      const startDateStr = start.toISOString().split('T')[0];
      
      // 计算默认日期范围的天数差
      const daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      // 2. 计算每个用户的打卡率，筛选活跃用户
      const activeUsers = [];
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < start) {
          // 如果用户首次建议时间早于开始日期，存活天数就是选择的时间范围
          survivalDays = daysDiff;
        } else {
          // 如果用户首次建议时间晚于开始日期，存活天数是从首次建议到结束日期的天数
          survivalDays = Math.floor((end.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // 查询用户在时间范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        const checkinParams = [user.phone, startDateStr, endDateStr];
        const checkinResult = await this.dataSource.query(checkinQuery, checkinParams);
        const checkinDays = parseInt(checkinResult[0].checkin_days, 10);
        
        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;
        
        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          // 转换性别格式
          user.gender = user.gender === '男' ? 'M' : user.gender === '女' ? 'F' : user.gender;
          
          // 添加打卡率信息
          user.checkin_rate = (checkinRate * 100).toFixed(2) + '%';
          user.checkin_days = checkinDays;
          user.survival_days = survivalDays;
          
          activeUsers.push(user);
        }
      }
      
      this.logger.log(`活跃用户详情: ${activeUsers.length} 条记录`);
      return activeUsers;
    } catch (error) {
      this.logger.error(`获取活跃用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取日活用户详情
  async getDailyActiveUserDetails(managementType?: string): Promise<any[]> {
    this.logger.log(`获取日活用户详情: managementType=${managementType}`);
    
    try {
      // 计算前一天的日期
      const date = new Date();
      date.setDate(date.getDate() - 1);
      const previousDay = date.toISOString().split('T')[0];
      
      this.logger.log(`计算日期: ${previousDay}`);
      
      // 查询前一天的打卡用户详情，不需要医生审核的健康建议
      let query = `
        WITH LatestAdvice AS (
          SELECT 
            a.OrderID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        LEFT JOIN Orders o ON c.customer_id = o.UserID
        LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE DATE(cr.Completion_Time) = ?
      `;
      
      const params = [previousDay];
      
      // 如果指定了管理类型，需要关联到 Advice 表进行筛选
      if (managementType && managementType !== 'all') {
        query = `
          WITH LatestAdvice AS (
            SELECT 
              a.OrderID,
              a.Advice_Module_ID,
              a.Advice_User_ID,
              a.Assign_User_ID,
              ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
            FROM Advice a
          )
          SELECT DISTINCT
            c.name,
            c.phone,
            CASE 
              WHEN c.gender = '男' THEN 'M'
              WHEN c.gender = '女' THEN 'F'
              ELSE c.gender 
            END AS gender,
            TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
            am.Name AS module_name,
            u1.Name AS manager_name,
            u2.Name AS doctor_name
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.customer_id = o.UserID
          INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          WHERE DATE(cr.Completion_Time) = ?
          AND la.Advice_Module_ID = ?
        `;
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个日活用户详情`);
      
      return users;
    } catch (error) {
      this.logger.error(`获取日活用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取按性别筛选的用户详情
  async getUserDetailsByGender(gender?: string, managementType?: string): Promise<any[]> {
    this.logger.log(`获取按性别筛选的用户详情: gender=${gender}, managementType=${managementType}`);
    
    try {
      // 将英文性别转换为中文
      const chineseGender = gender === 'M' ? '男' : gender === 'F' ? '女' : gender;
      
      // 使用与 getTotalUsers 相同的条件，并添加性别筛选
      const query = `
        WITH LatestAdvice AS (
          SELECT 
            a.OrderID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE la.Advice_User_ID IS NOT NULL
        AND c.gender = ?
        ${managementType && managementType !== 'all' ? 'AND la.Advice_Module_ID = ?' : ''}
        LIMIT 50`;
      
      const params = [chineseGender];
      
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个性别为 ${chineseGender} 的用户详情`);
      
      return users;
    } catch (error) {
      this.logger.error(`获取按性别筛选的用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取所有管理类型（Advice Modules）
  async getAdviceModules(): Promise<any[]> {
    this.logger.log('获取所有管理类型（Advice Modules）');
    
    try {
      // 直接使用原始SQL查询获取所有管理类型
      const query = `
        SELECT ID, Name 
        FROM Advice_Module 
        ORDER BY Name
      `;
      
      this.logger.debug(`SQL查询: ${query}`);
      
      const result = await this.dataSource.query(query);
      this.logger.log(`查询结果: ${JSON.stringify(result)}`);
      
      return result;
    } catch (error) {
      this.logger.error(`获取管理类型失败: ${error.message}`, error.stack);
      return [];
    }
  }
} 