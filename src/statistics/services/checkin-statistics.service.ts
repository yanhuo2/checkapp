import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 打卡统计服务
 * 负责处理所有与打卡相关的统计业务逻辑
 */
@Injectable()
export class CheckinStatisticsService {
  private readonly logger = new Logger(CheckinStatisticsService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取总参与管理数
   */
  async getTotalUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取总参与管理数: managementType=${managementType}`);

    try {
      let query = `
        SELECT COUNT(DISTINCT c.ID) as total
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      const result = await this.dataSource.query(query, params);
      const totalUsers =
        result && result.length > 0 ? parseInt(result[0].total, 10) : 0;

      this.logger.log(`总参与管理数计算结果: ${totalUsers}`);
      return totalUsers;
    } catch (error) {
      this.logger.error(`获取总参与管理数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  /**
   * 获取周期内活跃人数
   * 活跃用户定义：打卡率 >= 70%
   */
  async getActiveUsers(
    managementType?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<number> {
    this.logger.log(
      `获取周期内活跃人数: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      // 设置日期范围
      let startDateStr, endDateStr;

      if (startDate && endDate) {
        startDateStr = startDate;
        endDateStr = endDate;
      } else {
        const endDateObj = new Date();
        endDateStr = endDateObj.toISOString().split('T')[0];

        const startDateObj = new Date();
        startDateObj.setMonth(startDateObj.getMonth() - 1);
        startDateStr = startDateObj.toISOString().split('T')[0];
      }

      const startDateObj = new Date(startDateStr);
      const endDateObj = new Date(endDateStr);
      endDateObj.setHours(23, 59, 59, 999);

      // 计算日期范围的天数差
      const daysDiff =
        Math.max(
          1,
          Math.floor(
            (endDateObj.getTime() - startDateObj.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ) + 1;

      // 单天查询优化
      if (startDateStr === endDateStr) {
        let singleDayQuery = `
          SELECT COUNT(DISTINCT cp.Phone) as active_count
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
        `;

        const singleDayParams = [startDateStr];

        if (managementType && managementType !== 'all') {
          singleDayQuery += `
            AND EXISTS (
              SELECT 1 FROM Advice a 
              WHERE a.Customer_ID = c.ID 
              AND a.Advice_Module_ID = ?
            )
          `;
          singleDayParams.push(managementType);
        }

        const result = await this.dataSource.query(
          singleDayQuery,
          singleDayParams,
        );
        return result && result.length > 0
          ? parseInt(result[0].active_count, 10)
          : 0;
      }

      // 多天周期计算逻辑
      let userQuery = `
        SELECT c.ID as customer_id, cp.Phone as phone
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const userParams = [];
      if (managementType && managementType !== 'all') {
        userQuery += ' AND a.Advice_Module_ID = ?';
        userParams.push(managementType);
      }

      userQuery += ' GROUP BY c.ID, cp.Phone';

      const users = await this.dataSource.query(userQuery, userParams);

      if (users.length === 0) {
        return 0;
      }

      // 批量查询用户打卡天数
      const userPhones = users.map((user) => user.phone);
      const checkinQuery = `
        SELECT cp.Phone as phone, COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
        FROM Checkin_Record cr
        JOIN Customer c ON cr.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone IN (${userPhones.map(() => '?').join(',')})
        AND cr.Completion_Time BETWEEN ? AND ?
        GROUP BY cp.Phone
      `;

      const checkinParams = [
        ...userPhones,
        startDateStr + ' 00:00:00',
        endDateObj.toISOString().substr(0, 19).replace('T', ' '),
      ];

      const checkinResults = await this.dataSource.query(
        checkinQuery,
        checkinParams,
      );

      const phoneToCheckinDays = {};
      checkinResults.forEach((result) => {
        phoneToCheckinDays[result.phone] = parseInt(result.checkin_days, 10);
      });

      // 计算活跃用户数（打卡率 >= 70%）
      let activeUsers = 0;
      for (const user of users) {
        const checkinDays = phoneToCheckinDays[user.phone] || 0;
        const checkinRate = checkinDays / daysDiff;

        if (checkinRate >= 0.7) {
          activeUsers++;
        }
      }

      this.logger.log(`周期内活跃人数: ${activeUsers}`);
      return activeUsers;
    } catch (error) {
      this.logger.error(
        `获取周期内活跃人数失败: ${error.message}`,
        error.stack,
      );
      return 0;
    }
  }

  /**
   * 获取日活人数
   * 默认查询前一天的活跃用户数
   */
  async getDailyActiveUsers(
    managementType?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<number> {
    this.logger.log(
      `获取日活人数: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      let previousDay;

      if (endDate) {
        const endDateObj = new Date(endDate);
        if (!isNaN(endDateObj.getTime())) {
          const prevDayObj = new Date(endDateObj);
          prevDayObj.setDate(prevDayObj.getDate() - 1);
          previousDay = prevDayObj.toISOString().split('T')[0];
        } else {
          const date = new Date();
          date.setDate(date.getDate() - 1);
          previousDay = date.toISOString().split('T')[0];
        }
      } else {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        previousDay = date.toISOString().split('T')[0];
      }

      let query;
      const params = [previousDay];

      if (managementType && managementType !== 'all') {
        query = `
          SELECT COUNT(DISTINCT c.ID) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          LEFT JOIN Advice a ON c.ID = a.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_User_ID IS NOT NULL
          AND a.Advice_Module_ID = ?
        `;
        params.push(managementType);
      } else {
        query = `
          SELECT COUNT(DISTINCT c.ID) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          LEFT JOIN Advice a ON c.ID = a.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_User_ID IS NOT NULL
        `;
      }

      const result = await this.dataSource.query(query, params);
      const dailyActive =
        result && result.length > 0 ? parseInt(result[0].daily_active, 10) : 0;

      this.logger.log(`日活人数: ${dailyActive}`);
      return dailyActive;
    } catch (error) {
      this.logger.error(`获取日活人数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  /**
   * 获取性别分布
   */
  async getGenderDistribution(managementType?: string): Promise<any[]> {
    this.logger.log(`获取性别分布: managementType=${managementType}`);

    try {
      let query = `
        SELECT
          CASE
            WHEN c.gender = '男' OR c.gender = 'M' THEN 'M'
            WHEN c.gender = '女' OR c.gender = 'F' THEN 'F'
            ELSE 'O'
          END AS gender,
          COUNT(DISTINCT c.ID) AS count
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];
      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      query +=
        " GROUP BY CASE WHEN c.gender = '男' OR c.gender = 'M' THEN 'M' WHEN c.gender = '女' OR c.gender = 'F' THEN 'F' ELSE 'O' END";

      const result = await this.dataSource.query(query, params);

      if (!result || result.length === 0) {
        return [
          { gender: 'M', count: 0 },
          { gender: 'F', count: 0 },
        ];
      }

      const malePart = result.find((r) => r.gender === 'M');
      const femalePart = result.find((r) => r.gender === 'F');

      const maleCount = malePart ? parseInt(malePart.count, 10) : 0;
      const femaleCount = femalePart ? parseInt(femalePart.count, 10) : 0;

      return [
        { gender: 'M', count: maleCount },
        { gender: 'F', count: femaleCount },
      ];
    } catch (error) {
      this.logger.error(`获取性别分布失败: ${error.message}`, error.stack);
      return [
        { gender: 'M', count: 0 },
        { gender: 'F', count: 0 },
      ];
    }
  }

  /**
   * 获取总参与管理用户详情
   */
  async getTotalUserDetails(managementType?: string): Promise<any[]> {
    this.logger.log(`获取总参与管理用户详情: managementType=${managementType}`);

    try {
      const query = `
        WITH LatestAdvice AS (
          SELECT 
            a.Customer_ID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT
          c.name,
          cp.Phone as phone,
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
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        INNER JOIN LatestAdvice la ON c.ID = la.Customer_ID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE la.Advice_User_ID IS NOT NULL
        ${managementType && managementType !== 'all' ? 'AND la.Advice_Module_ID = ?' : ''}
        GROUP BY c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name
        LIMIT 50`;

      const params = [];
      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }

      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个总参与管理用户详情`);

      return users;
    } catch (error) {
      this.logger.error(
        `获取总参与管理用户详情失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取活跃用户详情
   */
  async getActiveUserDetails(
    managementType?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取活跃用户详情: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      // 设置日期范围
      let startDateStr, endDateStr;

      if (startDate && endDate) {
        startDateStr = startDate;
        endDateStr = endDate;
      } else {
        const endDateObj = new Date();
        endDateStr = endDateObj.toISOString().split('T')[0];

        const startDateObj = new Date();
        startDateObj.setMonth(startDateObj.getMonth() - 1);
        startDateStr = startDateObj.toISOString().split('T')[0];
      }

      const startDateObj = new Date(startDateStr);
      const endDateObj = new Date(endDateStr);
      endDateObj.setHours(23, 59, 59, 999);

      const daysDiff =
        Math.max(
          1,
          Math.floor(
            (endDateObj.getTime() - startDateObj.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ) + 1;

      // 1. 获取总参与管理的用户列表
      let userQuery = `
        SELECT c.ID as customer_id, cp.Phone as phone
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const userParams = [];
      if (managementType && managementType !== 'all') {
        userQuery += ' AND a.Advice_Module_ID = ?';
        userParams.push(managementType);
      }

      userQuery += ' GROUP BY c.ID, cp.Phone';

      const users = await this.dataSource.query(userQuery, userParams);

      if (users.length === 0) {
        return [];
      }

      // 2. 计算每个用户在选定日期范围内的打卡天数
      const userPhones = users.map((user) => user.phone);

      const checkinQuery = `
        SELECT cp.Phone as phone, COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
        FROM Checkin_Record cr
        JOIN Customer c ON cr.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone IN (${userPhones.map(() => '?').join(',')})
        AND cr.Completion_Time BETWEEN ? AND ?
        GROUP BY cp.Phone
      `;

      const checkinParams = [
        ...userPhones,
        startDateStr + ' 00:00:00',
        endDateObj.toISOString().substr(0, 19).replace('T', ' '),
      ];
      const checkinResults = await this.dataSource.query(
        checkinQuery,
        checkinParams,
      );

      const phoneToCheckinDays = {};
      checkinResults.forEach((result) => {
        phoneToCheckinDays[result.phone] = parseInt(result.checkin_days, 10);
      });

      // 3. 筛选活跃用户（打卡率 >= 70%）
      const activeUsers = users.filter((user) => {
        const checkinDays = phoneToCheckinDays[user.phone] || 0;
        const checkinRate = checkinDays / daysDiff;
        return checkinRate >= 0.7;
      });

      if (activeUsers.length === 0) {
        return [];
      }

      // 4. 获取活跃用户的完整信息
      const activeUserPhones = activeUsers.map((user) => user.phone);

      const phoneToCheckinRate = {};
      activeUsers.forEach((user) => {
        const checkinDays = phoneToCheckinDays[user.phone] || 0;
        const checkinRate = checkinDays / daysDiff;
        phoneToCheckinRate[user.phone] = checkinRate;
      });

      let detailQuery = `
        WITH LatestAdvice AS (
          SELECT 
            a.Customer_ID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT 
          c.ID as customer_id,
          c.name,
          cp.Phone as phone,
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
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN LatestAdvice la ON c.ID = la.Customer_ID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE cp.Phone IN (${activeUserPhones.map(() => '?').join(',')})
      `;

      const detailParams = [...activeUserPhones];

      if (managementType && managementType !== 'all') {
        detailQuery += ' AND la.Advice_Module_ID = ?';
        detailParams.push(managementType);
      }

      detailQuery +=
        ' GROUP BY c.ID, c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name';

      const activeUserDetails = await this.dataSource.query(
        detailQuery,
        detailParams,
      );

      // 为每个用户添加打卡率信息
      const enrichedUserDetails = activeUserDetails.map((user) => {
        const checkinRate = phoneToCheckinRate[user.phone] || 0;
        return {
          ...user,
          checkin_rate: checkinRate,
          checkin_rate_percent: (checkinRate * 100).toFixed(2) + '%',
          checkin_days: phoneToCheckinDays[user.phone] || 0,
          total_days: daysDiff,
        };
      });

      return enrichedUserDetails;
    } catch (error) {
      this.logger.error(
        `获取活跃用户详情失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取日活用户详情
   */
  async getDailyActiveUserDetails(
    managementType?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取日活用户详情: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      let previousDay;

      if (endDate) {
        const endDateObj = new Date(endDate);
        if (!isNaN(endDateObj.getTime())) {
          const prevDayObj = new Date(endDateObj);
          prevDayObj.setDate(prevDayObj.getDate() - 1);
          previousDay = prevDayObj.toISOString().split('T')[0];
        } else {
          const date = new Date();
          date.setDate(date.getDate() - 1);
          previousDay = date.toISOString().split('T')[0];
        }
      } else {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        previousDay = date.toISOString().split('T')[0];
      }

      let query = `
        WITH LatestAdvice AS (
          SELECT 
            a.Customer_ID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        ),
        UserCheckin AS (
          SELECT DISTINCT
            cr.Customer_ID,
            MIN(cr.Completion_Time) as first_checkin_time
          FROM Checkin_Record cr
          WHERE DATE(cr.Completion_Time) = ?
          GROUP BY cr.Customer_ID
        )
        SELECT DISTINCT
          c.name,
          cp.Phone as phone,
          CASE 
            WHEN c.gender = '男' OR c.gender = 'M' THEN 'M'
            WHEN c.gender = '女' OR c.gender = 'F' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
          am.Name AS module_name,
          u1.Name AS manager_name,
          u2.Name AS doctor_name
        FROM UserCheckin uc
        JOIN Customer c ON uc.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN LatestAdvice la ON c.ID = la.Customer_ID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE la.Advice_User_ID IS NOT NULL
      `;

      const params = [previousDay];

      if (managementType && managementType !== 'all') {
        query += ' AND la.Advice_Module_ID = ?';
        params.push(managementType);
      }

      query +=
        ' GROUP BY c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name';

      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个日活用户详情`);

      return users;
    } catch (error) {
      this.logger.error(
        `获取日活用户详情失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取按性别筛选的用户详情
   */
  async getUserDetailsByGender(
    gender?: string,
    managementType?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取按性别筛选的用户详情: gender=${gender}, managementType=${managementType}`,
    );

    try {
      const chineseGender =
        gender === 'M' ? '男' : gender === 'F' ? '女' : gender;

      const query = `
        WITH LatestAdvice AS (
          SELECT 
            a.Customer_ID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
          FROM Advice a
        )
        SELECT DISTINCT
          c.name,
          cp.Phone as phone,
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
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        INNER JOIN LatestAdvice la ON c.ID = la.Customer_ID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        WHERE la.Advice_User_ID IS NOT NULL
        AND (
          CASE 
            WHEN ? = 'M' THEN c.gender = '男' OR c.gender = 'M'
            WHEN ? = 'F' THEN c.gender = '女' OR c.gender = 'F'
            ELSE c.gender = ?
          END
        )
        ${managementType && managementType !== 'all' ? 'AND la.Advice_Module_ID = ?' : ''}
        GROUP BY c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name
        LIMIT 50`;

      const params = [gender, gender, chineseGender];

      if (managementType && managementType !== 'all') {
        params.push(managementType);
      }

      const users = await this.dataSource.query(query, params);
      this.logger.log(
        `查询到 ${users.length} 个性别为 ${gender} 的用户详情`,
      );

      return users;
    } catch (error) {
      this.logger.error(
        `获取按性别筛选的用户详情失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取用户打卡报表数据
   * 注意:此方法较为复杂,包含大量数据库查询,已进行简化处理
   */
  async getUserCheckinReportData(
    startDate?: string,
    endDate?: string,
    phone?: string,
    name?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取用户打卡报表数据，参数：startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`,
    );

    try {
      // 日期范围处理
      if (!startDate) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
        startDate = thirtyDaysAgo.toISOString().split('T')[0];
      }

      if (!endDate) {
        const now = new Date();
        endDate = now.toISOString().split('T')[0];
      }

      // 构建基础查询
      let userQuery = `
        SELECT DISTINCT
          c.name,
          cp.Phone as phone,
          c.ID,
          c.gender
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE 1=1
      `;

      const queryParams = [];

      if (phone) {
        userQuery += ` AND cp.Phone = ?`;
        queryParams.push(phone);
      }

      if (name) {
        userQuery += ` AND c.name LIKE ?`;
        queryParams.push(`%${name}%`);
      }

      const users = await this.dataSource.query(userQuery, queryParams);

      if (users.length === 0) {
        return [];
      }

      // 生成日期范围
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);
      endDateObj.setHours(23, 59, 59, 999);

      const dateRange = [];
      const currentDate = new Date(startDateObj);

      while (currentDate <= endDateObj) {
        dateRange.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const reportData = [];

      // 为每个用户的每一天生成报表数据
      for (const user of users) {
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
            FROM Checkin_Record cr
            LEFT JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
            LEFT JOIN Checkin_Unit cu ON cr.Unit_ID = cu.ID
            JOIN Customer c ON cr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE cp.Phone = ? AND DATE(cr.Completion_Time) = ?
            ORDER BY cr.Completion_Time ASC
          `;

          const records = await this.dataSource.query(recordsQuery, [
            user.phone,
            date,
          ]);

          // 获取饮食记录
          const dietQuery = `
            SELECT 
              dr.id,
              dr.calories,
              dr.description,
              dr.meal_type_id,
              mt.name as meal_type_name,
              DATE_FORMAT(dr.record_time, '%Y-%m-%d %H:%i') as record_time
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            LEFT JOIN Meal_Type mt ON dr.meal_type_id = mt.id
            WHERE cp.Phone = ? AND DATE(dr.record_time) = ?
            ORDER BY dr.record_time ASC
          `;

          const dietRecords = await this.dataSource.query(dietQuery, [
            user.phone,
            date,
          ]);

          // 计算总热量
          const totalCaloriesInQuery = `
            SELECT COALESCE(SUM(dr.calories), 0) as total_calories
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE cp.Phone = ? AND DATE(dr.record_time) = ?
          `;

          const totalCaloriesInResult = await this.dataSource.query(
            totalCaloriesInQuery,
            [user.phone, date],
          );
          const totalCaloriesIn =
            totalCaloriesInResult[0]?.total_calories || 0;

          const totalCaloriesOutQuery = `
            SELECT COALESCE(SUM(cr.calories), 0) as total_calories
            FROM Checkin_Record cr
            JOIN Customer c ON cr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE cp.Phone = ? AND DATE(cr.Completion_Time) = ?
          `;

          const totalCaloriesOutResult = await this.dataSource.query(
            totalCaloriesOutQuery,
            [user.phone, date],
          );
          const totalCaloriesOut =
            totalCaloriesOutResult[0]?.total_calories || 0;

          // 格式化记录
          const exerciseRecords = records.map(
            (record) =>
              `打卡${record.Checkin_Type_Name || '运动'} ${record.Quantity || 0} ${record.Unit_Name || '次'}，消耗 ${record.calories || 0} 千卡 ${record.Completion_Time || ''}`,
          );

          let dietRecordsText = '';
          if (dietRecords.length > 0) {
            const mealGroups: Record<string, any[]> = {};
            dietRecords.forEach((record: any) => {
              const mealType = record.meal_type_name || '其他';
              if (!mealGroups[mealType]) {
                mealGroups[mealType] = [];
              }
              mealGroups[mealType].push(record);
            });

            for (const [mealType, records] of Object.entries(mealGroups)) {
              let mealTypeCalories = 0;
              records.forEach((record) => {
                mealTypeCalories += Number(record.calories || 0);
              });

              dietRecordsText += `${mealType}：根据您的饮食内容，摄入热量千卡\n`;

              for (const record of records) {
                const description = record.description || '未记录详情';
                const calories = record.calories || 0;
                dietRecordsText += `- ${description}：${calories} 千卡\n`;
              }

              dietRecordsText += `- 总热量：${mealTypeCalories} 千卡\n`;
            }
          }

          reportData.push({
            serialNumber: i + 1,
            date: formattedDate,
            exerciseGoals: ['暂无运动目标'],
            exerciseRecords:
              exerciseRecords.length > 0 ? exerciseRecords : ['今日无运动记录'],
            dietGoals: ['暂无饮食目标'],
            dietRecordsText: dietRecordsText || '今日无饮食记录',
            totalCaloriesIn: Number(totalCaloriesIn),
            totalCaloriesOut: Number(totalCaloriesOut),
            caloriesDiff: Number(totalCaloriesIn) - Number(totalCaloriesOut),
          });
        }
      }

      return reportData;
    } catch (error) {
      this.logger.error(
        `获取用户打卡报表数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取每日打卡客户列表
   */
  async getDailyCheckinList(
    startDate?: string,
    endDate?: string,
    checkinType?: string,
  ): Promise<any> {
    this.logger.log(
      `获取每日打卡客户列表: startDate=${startDate}, endDate=${endDate}, checkinType=${checkinType}`,
    );

    try {
      if (!startDate) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        startDate = sevenDaysAgo.toISOString().split('T')[0];
      }

      if (!endDate) {
        const now = new Date();
        endDate = now.toISOString().split('T')[0];
      }

      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      const dateRange = [];
      const currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        dateRange.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const dailyCheckinStats = [];
      const dailyCheckinUsers = [];

      for (const date of dateRange) {
        const startOfDay = `${date} 00:00:00`;
        const endOfDay = `${date} 23:59:59`;

        // 查询当日打卡统计
        const query = `
          WITH all_activities AS (
            SELECT 
              cr.Customer_ID,
              cp.Phone,
              'exercise' as activity_type,
              cr.Completion_Time as activity_time
            FROM Checkin_Record cr
            JOIN Customer c ON cr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE cr.Checkin_Type_ID != 4
            AND cr.Completion_Time BETWEEN ? AND ?
            
            UNION ALL
            
            SELECT 
              dr.Customer_ID,
              cp.Phone,
              'diet' as activity_type,
              dr.record_time as activity_time
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE dr.record_time BETWEEN ? AND ?
          )
          SELECT 
            DATE(activity_time) as checkin_date,
            COUNT(DISTINCT Phone) as total_users,
            COUNT(DISTINCT CASE WHEN activity_type = 'exercise' THEN Phone END) as exercise_users,
            SUM(CASE WHEN activity_type = 'exercise' THEN 1 ELSE 0 END) as exercise_count,
            COUNT(DISTINCT CASE WHEN activity_type = 'diet' THEN Phone END) as diet_users,
            SUM(CASE WHEN activity_type = 'diet' THEN 1 ELSE 0 END) as diet_count
          FROM all_activities
          GROUP BY checkin_date`;

        const result = await this.dataSource.query(query, [
          startOfDay,
          endOfDay,
          startOfDay,
          endOfDay,
        ]);

        if (result && result.length > 0) {
          dailyCheckinStats.push({
            date,
            totalUsers: parseInt(result[0].total_users || 0, 10),
            exerciseCount: parseInt(result[0].exercise_count || 0, 10),
            exerciseUsers: parseInt(result[0].exercise_users || 0, 10),
            dietCount: parseInt(result[0].diet_count || 0, 10),
            dietUsers: parseInt(result[0].diet_users || 0, 10),
          });
        } else {
          dailyCheckinStats.push({
            date,
            totalUsers: 0,
            exerciseCount: 0,
            exerciseUsers: 0,
            dietCount: 0,
            dietUsers: 0,
          });
        }

        // 查询当日打卡用户详情
        const userQuery = `
          SELECT 
            c.ID as customer_id,
            c.name,
            cp.Phone as phone,
            CASE 
              WHEN c.gender = '男' THEN 'M'
              WHEN c.gender = '女' THEN 'F'
              ELSE c.gender 
            END AS gender,
            TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age,
            MAX(cr.Completion_Time) as last_checkin_time
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE cr.Completion_Time BETWEEN ? AND ?
          GROUP BY c.ID, c.name, cp.Phone, gender, age
          ORDER BY c.name
        `;

        const users = await this.dataSource.query(userQuery, [
          startOfDay,
          endOfDay,
        ]);

        const processedUsers = users.map((user) => ({
          date,
          customerId: user.customer_id,
          name: user.name,
          phone: user.phone,
          gender: user.gender,
          age: user.age,
          lastCheckinTime: user.last_checkin_time,
        }));

        dailyCheckinUsers.push(...processedUsers);
      }

      // 按日期降序排序
      dailyCheckinStats.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      });

      dailyCheckinUsers.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      });

      return {
        stats: dailyCheckinStats,
        users: dailyCheckinUsers,
      };
    } catch (error) {
      this.logger.error(
        `获取每日打卡客户列表失败: ${error.message}`,
        error.stack,
      );
      return {
        stats: [],
        users: [],
      };
    }
  }

  /**
   * 获取客户信息
   */
  async getCustomerInfo(phone?: string, name?: string): Promise<any[]> {
    this.logger.log(`获取客户基本信息，参数：phone=${phone}, name=${name}`);

    try {
      let query = `
        SELECT 
          c.name,
          cp.Phone as phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE 1=1
      `;

      const params = [];

      if (phone) {
        query += ` AND cp.Phone = ?`;
        params.push(phone);
      }

      if (name) {
        query += ` AND c.name LIKE ?`;
        params.push(`%${name}%`);
      }

      query += ` LIMIT 1`;

      const result = await this.dataSource.query(query, params);
      return result;
    } catch (error) {
      this.logger.error(
        `获取客户基本信息失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }
}

