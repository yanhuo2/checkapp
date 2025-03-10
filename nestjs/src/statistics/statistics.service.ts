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
  async getActiveUsers(managementType?: string, startDate?: string, endDate?: string): Promise<number> {
    this.logger.log(`获取周期内活跃人数: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);
    
    try {
      // 1. 获取所有有健康建议的用户
      const userQuery = `
        SELECT
          c.customer_id AS customer_id,
          c.phone AS phone,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
        GROUP BY c.customer_id, c.phone`;
      
      const users = await this.dataSource.query(userQuery);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      if (users.length === 0) {
        return 0;
      }
      
      // 2. 计算日期范围天数
      let start, end, daysDiff;
      
      if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
      } else {
        // 默认查询全部时间
        const firstAdviceDates = users.map(user => new Date(user.first_advice_date));
        start = new Date(Math.min(...firstAdviceDates));
        end = new Date();
        this.logger.log(`未提供日期范围，使用默认范围: ${start.toISOString().split('T')[0]} 至 ${end.toISOString().split('T')[0]}`);
      }
      
      daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      this.logger.log(`日期范围天数: ${daysDiff}`);
      
      // 3. 计算每个用户的打卡率
      let activeUsers = 0;
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < start) {
          // 用户建立档案时间早于选择时间范围初始日期，则取选择时间范围天数
          survivalDays = daysDiff;
        } else {
          // 用户建立档案时间晚于选择时间范围初始日期，则取用户建立档案时间至选择时间结束日期的天数
          survivalDays = Math.floor((end.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        this.logger.debug(`用户 ${user.customer_id} 首次建议日期: ${firstAdviceDate}`);
        this.logger.debug(`用户 ${user.customer_id} 存活天数: ${survivalDays}`);
        
        // 查询用户打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        const checkinParams = [user.phone, start.toISOString().split('T')[0], end.toISOString().split('T')[0]];
        this.logger.debug(`SQL查询(打卡天数): ${checkinQuery}, 参数: ${checkinParams}`);
        
        const checkinResult = await this.dataSource.query(checkinQuery, checkinParams);
        this.logger.debug(`查询结果: ${JSON.stringify(checkinResult)}`);
        
        const checkinDays = parseInt(checkinResult[0].checkin_days, 10);
        this.logger.debug(`用户 ${user.customer_id} 打卡天数: ${checkinDays}`);
        
        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;
        this.logger.debug(`用户 ${user.customer_id} 打卡率: ${checkinRate}`);
        
        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          activeUsers++;
        }
      }
      
      this.logger.log(`活跃用户数: ${activeUsers}`);
      return activeUsers;
    } catch (error) {
      this.logger.error(`获取周期内活跃人数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  // 获取日活人数
  async getDailyActiveUsers(managementType?: string, endDate?: string): Promise<number> {
    this.logger.log(`获取日活人数: managementType=${managementType}, endDate=${endDate}`);
    
    if (!endDate) {
      this.logger.warn('未提供结束日期，返回0');
      return 0;
    }

    try {
      // 计算前一天的日期
      const date = new Date(endDate);
      date.setDate(date.getDate() - 1);
      const previousDay = date.toISOString().split('T')[0];
      this.logger.log(`前一天日期: ${previousDay}`);
      
      // 查询前一天的打卡用户数
      const query = `
        SELECT COUNT(DISTINCT cr.phone) as daily_active
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        WHERE DATE(cr.Completion_Time) = ?
      `;
      
      const params = [previousDay];
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const result = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(result)}`);
      
      return result && result.length > 0 ? parseInt(result[0].daily_active, 10) : 0;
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
      // 使用与 getTotalUsers 完全相同的条件查询用户详情
      let query = `
        SELECT DISTINCT 
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender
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
  async getActiveUserDetails(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取活跃用户详情: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);
    
    try {
      // 1. 获取所有有健康建议的用户
      const userQuery = `
        SELECT
          c.customer_id AS customer_id,
          c.phone AS phone,
          c.name AS name,
          c.gender AS gender,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
        GROUP BY c.customer_id, c.phone, c.name, c.gender`;
      
      const users = await this.dataSource.query(userQuery);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      if (users.length === 0) {
        return [];
      }
      
      // 2. 计算日期范围天数
      let start, end, daysDiff;
      
      if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
      } else {
        // 默认查询全部时间
        const firstAdviceDates = users.map(user => new Date(user.first_advice_date));
        start = new Date(Math.min(...firstAdviceDates));
        end = new Date();
        this.logger.log(`未提供日期范围，使用默认范围: ${start.toISOString().split('T')[0]} 至 ${end.toISOString().split('T')[0]}`);
      }
      
      daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      this.logger.log(`日期范围天数: ${daysDiff}`);
      
      // 3. 计算每个用户的打卡率，筛选活跃用户
      const activeUsers = [];
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < start) {
          // 用户建立档案时间早于选择时间范围初始日期，则取选择时间范围天数
          survivalDays = daysDiff;
        } else {
          // 用户建立档案时间晚于选择时间范围初始日期，则取用户建立档案时间至选择时间结束日期的天数
          survivalDays = Math.floor((end.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        this.logger.debug(`用户 ${user.customer_id} 首次建议日期: ${firstAdviceDate}`);
        this.logger.debug(`用户 ${user.customer_id} 存活天数: ${survivalDays}`);
        
        // 查询用户打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        const checkinParams = [user.phone, start.toISOString().split('T')[0], end.toISOString().split('T')[0]];
        this.logger.debug(`SQL查询(打卡天数): ${checkinQuery}, 参数: ${checkinParams}`);
        
        const checkinResult = await this.dataSource.query(checkinQuery, checkinParams);
        this.logger.debug(`查询结果: ${JSON.stringify(checkinResult)}`);
        
        const checkinDays = parseInt(checkinResult[0].checkin_days, 10);
        this.logger.debug(`用户 ${user.customer_id} 打卡天数: ${checkinDays}`);
        
        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;
        this.logger.debug(`用户 ${user.customer_id} 打卡率: ${checkinRate}`);
        
        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          activeUsers.push({
            name: user.name,
            phone: user.phone,
            gender: user.gender === '男' ? 'M' : user.gender === '女' ? 'F' : user.gender,
            checkin_rate: Math.round(checkinRate * 100) + '%'
          });
        }
      }
      
      this.logger.log(`活跃用户详情数量: ${activeUsers.length}`);
      return activeUsers.slice(0, 50); // 限制返回数量
    } catch (error) {
      this.logger.error(`获取活跃用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取日活用户详情
  async getDailyActiveUserDetails(managementType?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取日活用户详情: managementType=${managementType}, endDate=${endDate}`);
    
    if (!endDate) {
      this.logger.warn('未提供结束日期，返回空数组');
      return [];
    }

    try {
      // 计算前一天的日期
      const date = new Date(endDate);
      date.setDate(date.getDate() - 1);
      const previousDay = date.toISOString().split('T')[0];
      this.logger.log(`前一天日期: ${previousDay}`);

      // 检查 Checkin_Record 表
      const checkRecordQuery = `SELECT COUNT(*) as count FROM Checkin_Record WHERE DATE(Completion_Time) = ?`;
      const recordCount = await this.dataSource.query(checkRecordQuery, [previousDay]);
      this.logger.log(`${previousDay} 日期的打卡记录有 ${recordCount[0].count} 条`);

      // 查询前一天打卡的用户详情
      const query = `
        SELECT DISTINCT 
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender
        FROM Customer c
        INNER JOIN Checkin_Record cr ON c.phone = cr.phone
        WHERE DATE(cr.Completion_Time) = ?
        LIMIT 50
      `;
      
      const params = [previousDay];
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个日活用户`);
      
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
        SELECT DISTINCT
          c.name,
          c.phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
        AND c.gender = ?
        ${managementType && managementType !== 'all' ? 'AND a.Advice_Module_ID = ?' : ''}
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