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
      // 设置日期范围
      let startDateObj, endDateObj, startDateStr, endDateStr;
      
      // 使用传入的日期范围，如果有的话
      if (startDate && endDate) {
        startDateObj = new Date(startDate);
        endDateObj = new Date(endDate);
        // 为了确保日期范围包含完整的一天，将结束日期设置为当天的23:59:59
        endDateObj.setHours(23, 59, 59, 999);
        startDateStr = startDate;
        endDateStr = endDate;
        this.logger.log(`使用传入的日期范围: ${startDateStr} 至 ${endDateStr}`);
      } else {
        // 获取当前日期作为结束日期
        endDateObj = new Date();
        endDateStr = endDateObj.toISOString().split('T')[0];
        
        // 获取一个月前的日期作为默认开始日期
        startDateObj = new Date();
        startDateObj.setMonth(startDateObj.getMonth() - 1);
        startDateStr = startDateObj.toISOString().split('T')[0];
        this.logger.log(`使用默认的日期范围: ${startDateStr} 至 ${endDateStr}`);
      }
      
      // 计算日期范围的天数差
      const daysDiff = Math.max(1, Math.floor((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) + 1);
      this.logger.log(`日期范围天数: ${daysDiff}`);

      // 当日期范围是单天时，直接查询该日期的打卡用户
      if (startDateStr === endDateStr) {
        this.logger.log(`检测到单天日期范围: ${startDateStr}，采用简化的活跃人数计算逻辑`);
        
        // 查询指定日期的打卡用户数
        let query = `
          SELECT COUNT(DISTINCT cr.phone) as active_count
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.customer_id = o.UserID
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          WHERE DATE(cr.Completion_Time) = ?
        `;
        
        const params = [startDateStr];
        
        if (managementType && managementType !== 'all') {
          query += ' AND a.Advice_Module_ID = ?';
          params.push(managementType);
        }
        
        this.logger.debug(`单天模式SQL查询: ${query}, 参数: ${params}`);
        const result = await this.dataSource.query(query, params);
        const activeUsers = result && result.length > 0 ? parseInt(result[0].active_count, 10) : 0;
        
        this.logger.log(`单天模式周期内活跃人数: ${activeUsers}`);
        return activeUsers;
      }
      
      // 否则，使用原有的多天周期计算逻辑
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
      
      // 2. 计算每个用户的打卡率
      let activeUsers = 0;
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < startDateObj) {
          // 如果用户首次建议时间早于开始日期，存活天数就是选择的时间范围
          survivalDays = daysDiff;
        } else {
          // 如果用户首次建议时间晚于开始日期，存活天数是从首次建议到结束日期的天数
          survivalDays = Math.floor((endDateObj.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // 确保存活天数至少为1天
        survivalDays = Math.max(1, survivalDays);
        
        // 查询用户在时间范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        // 调整结束日期为当天23:59:59以包含整天
        const endDateTime = new Date(endDateStr);
        endDateTime.setHours(23, 59, 59, 999);
        const endDateTimeStr = endDateTime.toISOString().substr(0, 19).replace('T', ' ');
        
        const checkinParams = [user.phone, startDateStr + ' 00:00:00', endDateTimeStr];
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

  // 处理团检组织信息
  private processCheckGroupInfo(users: any[]): any[] {
    this.logger.log(`处理团检组织信息，共 ${users.length} 条记录`);
    
    return users.map(user => {
      // 处理团检组织信息为空的情况
      if (!user.check_group_name) {
        // 如果订单类型包含"个"字，可以判断为个检
        if (user.order_type && user.order_type.includes('个')) {
          user.check_group_name = '个人体检';
        } else {
          user.check_group_name = '未指定';
        }
      }
      
      // 处理团检组织名称太长的情况
      if (user.check_group_name && user.check_group_name.length > 30) {
        // 记录原始值，以便调试
        const originalName = user.check_group_name;
        user.check_group_name_full = originalName;
        user.check_group_name = originalName.substring(0, 30) + '...';
        this.logger.debug(`团检组织名称过长，已截断: ${originalName} -> ${user.check_group_name}`);
      }
      
      return user;
    });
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
          o.Order_Time AS order_time,
          o.Order_Type AS order_type,
          o.Check_Group_Name AS check_group_name,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name,
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        WHERE la.Advice_User_ID IS NOT NULL
      `;
      
      const params = [];
      
      if (managementType && managementType !== 'all') {
        query += ' AND la.Advice_Module_ID = ?';
        params.push(managementType);
      }
      
      query += ' GROUP BY c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name LIMIT 50';
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个用户详情`);
      
      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(users);
      
      return processedUsers;
    } catch (error) {
      this.logger.error(`获取总参与管理用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取活跃用户详情
  async getActiveUserDetails(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取活跃用户详情: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);
    
    try {
      // 设置日期范围
      let startDateObj, endDateObj, startDateStr, endDateStr;
      
      // 使用传入的日期范围，如果有的话
      if (startDate && endDate) {
        startDateObj = new Date(startDate);
        endDateObj = new Date(endDate);
        // 为了确保日期范围包含完整的一天，将结束日期设置为当天的23:59:59
        endDateObj.setHours(23, 59, 59, 999);
        startDateStr = startDate;
        endDateStr = endDate;
        this.logger.log(`使用传入的日期范围: ${startDateStr} 至 ${endDateStr}`);
      } else {
        // 获取当前日期作为结束日期
        endDateObj = new Date();
        endDateStr = endDateObj.toISOString().split('T')[0];
        
        // 获取一个月前的日期作为默认开始日期
        startDateObj = new Date();
        startDateObj.setMonth(startDateObj.getMonth() - 1);
        startDateStr = startDateObj.toISOString().split('T')[0];
        this.logger.log(`使用默认的日期范围: ${startDateStr} 至 ${endDateStr}`);
      }
      
      // 计算日期范围的天数差
      const daysDiff = Math.max(1, Math.floor((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) + 1);
      this.logger.log(`日期范围天数: ${daysDiff}`);

      // 当日期范围是单天时，直接查询该日期的打卡用户
      if (startDateStr === endDateStr) {
        this.logger.log(`检测到单天日期范围: ${startDateStr}，采用简化的活跃用户详情查询逻辑`);
        
        // 查询指定日期的打卡用户详情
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
            o.Order_Time AS order_time,
            o.Order_Type AS order_type,
            o.Check_Group_Name AS check_group_name,
            am.Name AS module_name,
            u1.Name AS manager_name,
            u2.Name AS doctor_name,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name,
            '100%' as checkin_rate,
            1 as checkin_days,
            1 as survival_days
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.customer_id = o.UserID
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN Review r ON o.OrderID = r.OrderID
          LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          WHERE DATE(cr.Completion_Time) = ?
        `;
        
        const params = [startDateStr];
        
        if (managementType && managementType !== 'all') {
          query += ' AND la.Advice_Module_ID = ?';
          params.push(managementType);
        }
        
        query += ' GROUP BY c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name';
        
        this.logger.debug(`单天模式SQL查询: ${query}, 参数: ${params}`);
        const users = await this.dataSource.query(query, params);
        this.logger.log(`单天模式查询到 ${users.length} 个活跃用户详情`);

        // 处理团检组织信息
        const processedUsers = this.processCheckGroupInfo(users);
        
        if (processedUsers.length > 0) {
          this.logger.debug(`第一个用户数据示例: ${JSON.stringify(processedUsers[0])}`);
          // 检查order_time字段是否存在
          if (processedUsers[0].order_time) {
            this.logger.debug(`订单时间字段存在，格式: ${processedUsers[0].order_time}`);
          } else {
            this.logger.warn(`订单时间字段不存在!`);
          }
          
          // 检查order_type字段是否存在
          if (processedUsers[0].order_type) {
            this.logger.debug(`订单类型字段存在，值: ${processedUsers[0].order_type}`);
          } else {
            this.logger.warn(`订单类型字段不存在!`);
          }
          
          // 检查check_group_name字段是否存在
          if (processedUsers[0].check_group_name) {
            this.logger.debug(`团检组织字段存在，值: ${processedUsers[0].check_group_name}`);
          } else {
            this.logger.warn(`团检组织字段不存在!`);
          }
        }
        
        this.logger.log(`活跃用户详情: ${processedUsers.length} 条记录`);
        return processedUsers;
      }
      
      // 否则，使用原有的多天周期计算逻辑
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
          o.Order_Time AS order_time,
          o.Order_Type AS order_type,
          o.Check_Group_Name AS check_group_name,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name,
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        ${managementType && managementType !== 'all' ? 'WHERE la.Advice_Module_ID = ?' : ''}
        GROUP BY c.customer_id, c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name`;
      
      const params = [];
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }
      
      const users = await this.dataSource.query(userQuery, params);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      // 2. 计算每个用户的打卡率，筛选活跃用户
      const activeUsers = [];
      
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;
        
        if (firstAdviceDate < startDateObj) {
          // 如果用户首次建议时间早于开始日期，存活天数就是选择的时间范围
          survivalDays = daysDiff;
        } else {
          // 如果用户首次建议时间晚于开始日期，存活天数是从首次建议到结束日期的天数
          survivalDays = Math.floor((endDateObj.getTime() - firstAdviceDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // 确保存活天数至少为1天
        survivalDays = Math.max(1, survivalDays);
        
        // 查询用户在时间范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          WHERE cr.phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;
        
        // 调整结束日期为当天23:59:59以包含整天
        const endDateTime = new Date(endDateStr);
        endDateTime.setHours(23, 59, 59, 999);
        const endDateTimeStr = endDateTime.toISOString().substr(0, 19).replace('T', ' ');
        
        const checkinParams = [user.phone, startDateStr + ' 00:00:00', endDateTimeStr];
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
      
      if (activeUsers.length > 0) {
        this.logger.debug(`第一个用户数据示例: ${JSON.stringify(activeUsers[0])}`);
        // 检查order_time字段是否存在
        if (activeUsers[0].order_time) {
          this.logger.debug(`订单时间字段存在，格式: ${activeUsers[0].order_time}`);
        } else {
          this.logger.warn(`订单时间字段不存在!`);
        }
        
        // 检查order_type字段是否存在
        if (activeUsers[0].order_type) {
          this.logger.debug(`订单类型字段存在，值: ${activeUsers[0].order_type}`);
        } else {
          this.logger.warn(`订单类型字段不存在!`);
        }
        
        // 检查check_group_name字段是否存在
        if (activeUsers[0].check_group_name) {
          this.logger.debug(`团检组织字段存在，值: ${activeUsers[0].check_group_name}`);
        } else {
          this.logger.warn(`团检组织字段不存在!`);
        }
      }
      
      this.logger.log(`活跃用户详情: ${activeUsers.length} 条记录`);
      
      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(activeUsers);
      
      return processedUsers;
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
          o.Order_Time AS order_time,
          o.Order_Type AS order_type,
          o.Check_Group_Name AS check_group_name,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name,
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        LEFT JOIN Orders o ON c.customer_id = o.UserID
        LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        WHERE DATE(cr.Completion_Time) = ?
        GROUP BY c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name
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
            o.Order_Time AS order_time,
            o.Order_Type AS order_type,
            o.Check_Group_Name AS check_group_name,
            am.Name AS module_name,
            u1.Name AS manager_name,
            u2.Name AS doctor_name,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.customer_id = o.UserID
          INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN Review r ON o.OrderID = r.OrderID
          LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          WHERE DATE(cr.Completion_Time) = ?
          AND la.Advice_Module_ID = ?
          GROUP BY c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name
        `;
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个日活用户详情`);
      
      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(users);
      
      return processedUsers;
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
          o.Order_Time AS order_time,
          o.Order_Type AS order_type,
          o.Check_Group_Name AS check_group_name,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name,
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') AS diagnosis_name
        FROM Customer c
        INNER JOIN Orders o ON c.customer_id = o.UserID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        WHERE la.Advice_User_ID IS NOT NULL
        AND c.gender = ?
        ${managementType && managementType !== 'all' ? 'AND la.Advice_Module_ID = ?' : ''}
        GROUP BY c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name
        LIMIT 50`;
      
      const params = [chineseGender];
      
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }
      
      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);
      
      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个性别为 ${chineseGender} 的用户详情`);
      
      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(users);
      
      return processedUsers;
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

  // 获取用户打卡报表数据
  async getUserCheckinReportData(startDate?: string, endDate?: string, phone?: string, name?: string): Promise<any[]> {
    this.logger.log(`获取用户打卡报表数据: startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`);
    
    try {
      // 如果未提供开始日期，默认使用当前月份的第一天
      if (!startDate) {
        const now = new Date();
        startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      }
      
      // 如果未提供结束日期，默认使用当前日期
      if (!endDate) {
        const now = new Date();
        endDate = now.toISOString().split('T')[0];
      }
      
      // 验证日期格式
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        throw new Error('Invalid date format. Must be YYYY-MM-DD');
      }
      
      // 解析日期范围
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);
      endDateObj.setHours(23, 59, 59, 999); // 设置为当天结束时间
      
      // 计算日期范围内的天数
      const daysDiff = Math.floor((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      
      // 构建基础查询
      let userQuery = `
        SELECT DISTINCT
          c.name,
          c.phone,
          c.customer_id,
          c.gender
        FROM Customer c
        WHERE 1=1
      `;
      
      const queryParams = [];
      
      // 根据手机号筛选
      if (phone) {
        userQuery += ` AND c.phone = ?`;
        queryParams.push(phone);
      }
      
      // 根据姓名筛选
      if (name) {
        userQuery += ` AND c.name LIKE ?`;
        queryParams.push(`%${name}%`);
      }
      
      // 获取满足条件的用户
      const users = await this.dataSource.query(userQuery, queryParams);
      this.logger.log(`查询到 ${users.length} 个用户`);
      
      if (users.length === 0) {
        return [];
      }
      
      // 生成日期范围数组
      const dateRange = [];
      const currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        dateRange.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // 获取用户的打卡报表数据
      const reportData = [];
      
      // 获取用户的打卡目标
      for (const user of users) {
        // 获取用户打卡目标
        const goalsQuery = `
          SELECT 
            cg.ID,
            cg.Checkin_Type_ID,
            ct.Name as Checkin_Type_Name,
            cg.Quantity,
            cu.Name as Unit_Name,
            cg.comparison_operator
          FROM Checkin_Goal cg
          JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
          JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
          WHERE cg.phone = ?
        `;
        
        const goals = await this.dataSource.query(goalsQuery, [user.phone]);
        
        // 为日期范围内的每一天生成打卡数据
        for (let i = 0; i < dateRange.length; i++) {
          const date = dateRange[i];
          const formattedDate = date.replace(/-/g, '/');
          
          // 获取当天打卡记录
          const recordsQuery = `
            SELECT 
              cr.ID,
              cr.Checkin_Type_ID,
              ct.Name AS Checkin_Type_Name,
              cr.Quantity,
              cu.Name AS Unit_Name,
              cr.calories,
              DATE_FORMAT(cr.Completion_Time, '%Y-%m-%d %H:%i') as Completion_Time
            FROM 
              Checkin_Record cr
            LEFT JOIN 
              Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
            LEFT JOIN 
              Checkin_Unit cu ON cr.Unit_ID = cu.ID
            WHERE 
              cr.phone = ?
              AND DATE(cr.Completion_Time) = ?
            ORDER BY
              cr.Completion_Time ASC
          `;
          
          const records = await this.dataSource.query(recordsQuery, [user.phone, date]);
          
          // 获取饮食记录
          const dietQuery = `
            SELECT 
              dr.id,
              dr.calories,
              dr.description,
              dr.meal_type_id,
              mt.name as meal_type_name,
              DATE_FORMAT(dr.record_time, '%Y-%m-%d %H:%i') as record_time
            FROM 
              Diet_Record dr
            LEFT JOIN 
              Meal_Type mt ON dr.meal_type_id = mt.id
            WHERE 
              dr.phone = ?
              AND DATE(dr.record_time) = ?
            ORDER BY
              dr.record_time ASC
          `;
          
          const dietRecords = await this.dataSource.query(dietQuery, [user.phone, date]);
          
          // 获取当天饮食总摄入量
          const totalCaloriesInQuery = `
            SELECT COALESCE(SUM(calories), 0) as total_calories
            FROM Diet_Record
            WHERE phone = ? AND DATE(record_time) = ?
          `;
          
          const totalCaloriesInResult = await this.dataSource.query(totalCaloriesInQuery, [user.phone, date]);
          const totalCaloriesIn = totalCaloriesInResult[0]?.total_calories || 0;
          
          // 获取当天运动总消耗量
          const totalCaloriesOutQuery = `
            SELECT COALESCE(SUM(calories), 0) as total_calories
            FROM Checkin_Record
            WHERE phone = ? AND DATE(Completion_Time) = ?
          `;
          
          const totalCaloriesOutResult = await this.dataSource.query(totalCaloriesOutQuery, [user.phone, date]);
          const totalCaloriesOut = totalCaloriesOutResult[0]?.total_calories || 0;
          
          // 格式化运动目标
          const exerciseGoals = goals
            .filter(goal => goal.Checkin_Type_Name !== '饮食')
            .map(goal => {
              let goalText = `每天${goal.Checkin_Type_Name}`;
              
              switch (goal.comparison_operator) {
                case '=':
                  goalText += `=${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                case '>=':
                  goalText += `>=${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                case '<=':
                  goalText += `<=${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                default:
                  goalText += ` ${goal.Quantity} ${goal.Unit_Name}`;
              }
              
              return goalText;
            });
          
          // 格式化饮食目标
          const dietGoals = goals
            .filter(goal => goal.Checkin_Type_Name === '饮食')
            .map(goal => {
              let goalText = `每日饮食摄入`;
              
              switch (goal.comparison_operator) {
                case '=':
                  goalText += `等于 ${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                case '>=':
                  goalText += `大于等于 ${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                case '<=':
                  goalText += `小于等于 ${goal.Quantity} ${goal.Unit_Name}`;
                  break;
                default:
                  goalText += ` ${goal.Quantity} ${goal.Unit_Name}`;
              }
              
              return goalText;
            });
          
          // 格式化打卡记录
          const exerciseRecords = records.map(record => {
            const recordText = `打卡${record.Checkin_Type_Name} ${record.Quantity} ${record.Unit_Name}，消耗 ${record.calories || 0} 千卡 ${record.Completion_Time}`;
            return recordText;
          });
          
          // 格式化饮食记录
          let dietRecordsText = '';
          if (dietRecords.length > 0) {
            // 按照用餐类型分组
            const mealGroups: Record<string, any[]> = {};
            dietRecords.forEach((record: any) => {
              const mealType = record.meal_type_name || '其他';
              if (!mealGroups[mealType]) {
                mealGroups[mealType] = [];
              }
              mealGroups[mealType].push(record);
            });
            
            // 生成饮食记录文本
            for (const [mealType, records] of Object.entries(mealGroups)) {
              // 获取该餐类型的总卡路里
              let mealTypeCalories = 0;
              records.forEach(record => {
                mealTypeCalories += Number(record.calories || 0);
              });
              
              // 添加餐类型标题和总卡路里
              dietRecordsText += `${mealType}：根据您的饮食内容，摄入热量千卡\n`;
              
              // 添加每条记录
              for (const record of records) {
                const description = record.description || '未记录详情';
                const calories = record.calories || 0;
                dietRecordsText += `- ${description}：${calories} 千卡\n`;
              }
              
              // 添加该餐类型总卡路里
              dietRecordsText += `- 总热量：${mealTypeCalories} 千卡`;
              
              if (mealType !== Object.keys(mealGroups)[Object.keys(mealGroups).length - 1]) {
                dietRecordsText += `\n`;
              }
            }
          }
          
          // 添加到报表数据
          reportData.push({
            serialNumber: dateRange.length - i, // 序号是倒序的，最新日期序号是最大的
            date: formattedDate,
            exerciseGoals,
            exerciseRecords,
            dietGoals,
            dietRecordsText,
            totalCaloriesIn: Number(totalCaloriesIn),
            totalCaloriesOut: Number(totalCaloriesOut),
            caloriesDiff: Number(totalCaloriesIn) - Number(totalCaloriesOut)
          });
        }
      }
      
      return reportData;
    } catch (error) {
      this.logger.error(`获取用户打卡报表数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }
} 