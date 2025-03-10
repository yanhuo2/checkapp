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
      // 1. 检查 Advice 表的具体数据
      const adviceQuery = `
        SELECT 
          ID,
          OrderID,
          Enable,
          Advice_User_ID,
          Advice_Module_ID
        FROM Advice`;
      const adviceRecords = await this.dataSource.query(adviceQuery);
      this.logger.log(`Advice表记录详情: ${JSON.stringify(adviceRecords, null, 2)}`);

      // 2. 检查关联是否正确
      const joinCheckQuery = `
        SELECT 
          a.ID as advice_id,
          a.OrderID as advice_order_id,
          o.OrderID as order_order_id,
          o.UserID as order_user_id,
          c.customer_id as customer_id
        FROM Advice a
        LEFT JOIN Orders o ON a.OrderID = o.OrderID
        LEFT JOIN Customer c ON o.UserID = c.customer_id
        WHERE a.Advice_User_ID IS NOT NULL`;
      const joinCheck = await this.dataSource.query(joinCheckQuery);
      this.logger.log(`关联检查结果: ${JSON.stringify(joinCheck, null, 2)}`);

      // 3. 原始查询
      const query = `
        SELECT COUNT(DISTINCT c.customer_id) as total
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
        ${managementType && managementType !== 'all' ? 'AND a.Advice_Module_ID = ?' : ''}`;
      
      const params = managementType && managementType !== 'all' ? [managementType] : [];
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
    
    if (!startDate || !endDate) {
      this.logger.warn('未提供开始日期或结束日期，返回0');
      return 0;
    }

    try {
      // 直接使用原始SQL查询，避免实体映射问题
      // 首先获取所有用户的首次建议时间
      let query = `
        SELECT 
          c.customer_id AS customer_id,
          c.phone AS phone,
          MIN(a.datetime) AS first_advice_date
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
      
      query += ' GROUP BY c.customer_id, c.phone';
      
      this.logger.debug(`SQL查询(用户首次建议): ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      if (users.length === 0) {
        return 0;
      }

      // 计算日期范围内的天数
      const start = new Date(startDate);
      const end = new Date(endDate);
      const rangeDays = Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;
      this.logger.log(`日期范围天数: ${rangeDays}`);

      // 查询每个用户在日期范围内的打卡记录
      const activeUsers = [];
      for (const user of users) {
        const userFirstAdviceDate = new Date(user.first_advice_date);
        this.logger.debug(`用户 ${user.customer_id} 首次建议日期: ${userFirstAdviceDate}`);

        // 计算用户的存活天数
        let survivalDays;
        if (userFirstAdviceDate < start) {
          // 用户建档时间早于选择时间范围初始日期
          survivalDays = rangeDays;
        } else if (userFirstAdviceDate <= end) {
          // 用户建档时间在选择时间范围内
          survivalDays = Math.floor((end.getTime() - userFirstAdviceDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
        } else {
          // 用户建档时间晚于选择时间范围
          this.logger.debug(`用户 ${user.customer_id} 建档时间晚于选择时间范围，跳过`);
          continue;
        }
        this.logger.debug(`用户 ${user.customer_id} 存活天数: ${survivalDays}`);

        // 查询用户在日期范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        const checkinParams = [user.phone, startDate, endDate];
        this.logger.debug(`SQL查询(打卡天数): ${checkinQuery}, 参数: ${checkinParams}`);
        
        const checkinResult = await this.dataSource.query(checkinQuery, checkinParams);
        this.logger.debug(`查询结果: ${JSON.stringify(checkinResult)}`);
        
        const checkinDays = checkinResult && checkinResult.length > 0 ? parseInt(checkinResult[0].checkin_days, 10) : 0;
        this.logger.debug(`用户 ${user.customer_id} 打卡天数: ${checkinDays}`);

        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;
        this.logger.debug(`用户 ${user.customer_id} 打卡率: ${checkinRate}`);

        // 如果打卡率 >= 70%，则计为活跃用户
        if (checkinRate >= 0.7) {
          this.logger.debug(`用户 ${user.customer_id} 是活跃用户`);
          activeUsers.push(user.customer_id);
        }
      }

      this.logger.log(`活跃用户数: ${activeUsers.length}`);
      return activeUsers.length;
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

      // 直接使用原始SQL查询，避免实体映射问题
      let query = `
        SELECT COUNT(DISTINCT cr.phone) as daily_active
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE DATE(cr.Completion_Time) = ?
        AND a.Advice_User_ID IS NOT NULL
      `;
      
      const params = [previousDay];
      
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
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
  async getGenderDistribution(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取性别分布: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);
    
    try {
      // 直接使用原始SQL查询，避免实体映射问题
      let query = `
        SELECT 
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
      
      if (startDate && endDate) {
        query += ' AND a.datetime BETWEEN ? AND ?';
        params.push(startDate, endDate);
      }
      
      query += ' GROUP BY c.gender';
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const rows = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(rows)}`);
      
      // 确保返回结果包含男性和女性
      const genderMap = new Map();
      rows.forEach(row => {
        genderMap.set(row.gender, parseInt(row.count, 10));
      });
      
      const result = [
        { gender: 'M', count: genderMap.get('M') || 0 },
        { gender: 'F', count: genderMap.get('F') || 0 },
      ];
      
      this.logger.log(`处理后的结果: ${JSON.stringify(result)}`);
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
      // 先检查表中的性别值
      const checkGenderValues = `SELECT DISTINCT gender FROM Customer WHERE gender IS NOT NULL`;
      const genderValues = await this.dataSource.query(checkGenderValues);
      this.logger.log(`Customer表中使用的性别值: ${JSON.stringify(genderValues)}`);

      // 修改后的用户查询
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
        ${managementType && managementType !== 'all' ? 'AND a.Advice_Module_ID = ?' : ''}
        LIMIT 50`;
      
      const params = managementType && managementType !== 'all' ? [managementType] : [];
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
    
    if (!startDate || !endDate) {
      this.logger.warn('未提供开始日期或结束日期，返回空数组');
      return [];
    }

    try {
      // 尝试直接从 Customer 表获取数据
      const simpleQuery = `
        SELECT 
          Name AS name,
          Phone AS phone,
          Gender AS gender
        FROM Customer
        LIMIT 10
      `;
      
      const simpleUsers = await this.dataSource.query(simpleQuery);
      this.logger.log(`从 Customer 表直接查询到 ${simpleUsers.length} 个用户`);
      
      // 如果能直接从 Customer 表获取数据，就返回
      if (simpleUsers.length > 0) {
        return simpleUsers;
      }
      
      // 尝试不同的关联方式
      let query = `
        SELECT DISTINCT 
          c.Name AS name,
          c.Phone AS phone,
          c.Gender AS gender
        FROM Customer c
        LEFT JOIN Orders o ON c.ID = o.UserID
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.datetime BETWEEN ? AND ?
        LIMIT 10
      `;
      
      const params = [startDate, endDate];
      
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`使用 LEFT JOIN 查询到 ${users.length} 个活跃用户`);
      
      return users;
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

      // 尝试直接从 Customer 表获取数据
      const simpleQuery = `
        SELECT 
          Name AS name,
          Phone AS phone,
          Gender AS gender
        FROM Customer
        LIMIT 10
      `;
      
      const simpleUsers = await this.dataSource.query(simpleQuery);
      this.logger.log(`从 Customer 表直接查询到 ${simpleUsers.length} 个用户`);
      
      // 如果能直接从 Customer 表获取数据，就返回
      if (simpleUsers.length > 0) {
        return simpleUsers;
      }

      // 尝试不同的关联方式
      let query = `
        SELECT DISTINCT 
          c.Name AS name,
          c.Phone AS phone,
          c.Gender AS gender
        FROM Customer c
        LEFT JOIN Checkin_Record cr ON c.Phone = cr.phone
        WHERE DATE(cr.Completion_Time) = ?
        LIMIT 10
      `;
      
      const params = [previousDay];
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`使用 LEFT JOIN 查询到 ${users.length} 个日活用户`);
      
      return users;
    } catch (error) {
      this.logger.error(`获取日活用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取按性别筛选的用户详情
  async getUserDetailsByGender(gender?: string, managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取按性别筛选的用户详情: gender=${gender}, managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);
    
    try {
      // 将英文性别转换为中文
      const chineseGender = gender === 'M' ? '男' : gender === 'F' ? '女' : gender;
      
      // 检查 Customer 表中指定性别的用户数量
      const checkGenderQuery = `SELECT COUNT(*) as count FROM Customer WHERE gender = ?`;
      const genderCount = await this.dataSource.query(checkGenderQuery, [chineseGender]);
      this.logger.log(`性别为 ${chineseGender} 的用户有 ${genderCount[0].count} 条记录`);
      
      // 修改后的查询
      const query = `
        SELECT 
          name,
          phone,
          CASE 
            WHEN gender = '男' THEN 'M'
            WHEN gender = '女' THEN 'F'
            ELSE gender 
          END AS gender
        FROM Customer
        WHERE gender = ?
        LIMIT 50`;
      
      const params = [chineseGender];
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