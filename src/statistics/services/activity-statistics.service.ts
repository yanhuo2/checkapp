import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 活跃度统计服务
 * 负责处理用户活跃度相关的统计数据
 */
@Injectable()
export class ActivityStatisticsService {
  private readonly logger = new Logger(ActivityStatisticsService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取总参与管理数
   */
  async getTotalUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取总参与管理数: managementType=${managementType}`);

    try {
      // 检查各表是否有数据
      const customerCountQuery = 'SELECT COUNT(*) as count FROM Customer';
      const customerCount = await this.dataSource.query(customerCountQuery);
      this.logger.log(`Customer表记录数: ${customerCount[0].count}`);

      const ordersCountQuery = 'SELECT COUNT(*) as count FROM Orders';
      const ordersCount = await this.dataSource.query(ordersCountQuery);
      this.logger.log(`Orders表记录数: ${ordersCount[0].count}`);

      const adviceCountQuery = 'SELECT COUNT(*) as count FROM Advice';
      const adviceCount = await this.dataSource.query(adviceCountQuery);
      this.logger.log(`Advice表记录数: ${adviceCount[0].count}`);

      // 如果任何一个表没有数据，直接返回0
      if (
        customerCount[0].count === '0' ||
        ordersCount[0].count === '0' ||
        adviceCount[0].count === '0'
      ) {
        this.logger.warn('至少有一个必要的表没有数据，返回0');
        return 0;
      }

      // 优化查询：先查找有效的客户ID
      const customerQuery = `
        SELECT COUNT(DISTINCT c.ID) as total
        FROM Customer c
      `;

      const customerResult = await this.dataSource.query(customerQuery);
      this.logger.log(`有效客户数: ${customerResult[0].total}`);

      // 优化查询：检查关联是否存在
      const joinCheckQuery = `
        SELECT COUNT(DISTINCT c.ID) as count
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
      `;

      const joinCustomerOrderResult =
        await this.dataSource.query(joinCheckQuery);
      this.logger.log(
        `Customer与Orders关联数: ${joinCustomerOrderResult[0].count}`,
      );

      // 检查是否有有效的医生建议
      let adviceCheckQuery = `
        SELECT COUNT(DISTINCT c.ID) as count
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];

      if (managementType && managementType !== 'all') {
        adviceCheckQuery += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      this.logger.log(`SQL查询: ${adviceCheckQuery}, 参数: ${params}`);

      const result = await this.dataSource.query(adviceCheckQuery, params);
      const totalUsers =
        result && result.length > 0 ? parseInt(result[0].count, 10) : 0;

      this.logger.log(`总参与管理数: ${totalUsers}`);
      return totalUsers;
    } catch (error) {
      this.logger.error(
        `获取总参与管理数失败: ${error.message}`,
        error.stack,
      );
      return 0;
    }
  }

  /**
   * 获取周期内活跃人数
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

      // 验证日期格式和有效性
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(startDateStr) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(endDateStr)
      ) {
        this.logger.error(
          `日期格式无效: startDate=${startDateStr}, endDate=${endDateStr}`,
        );
        return 0;
      }

      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.error(
          `日期值无效: startDate=${startDateStr}, endDate=${endDateStr}`,
        );
        return 0;
      }

      // 日期有效性检查 - 确保开始日期不晚于结束日期
      if (startDateObj > endDateObj) {
        this.logger.warn(`开始日期晚于结束日期，交换日期值`);
        const tempDate = startDateStr;
        startDateStr = endDateStr;
        endDateStr = tempDate;

        const tempObj = startDateObj;
        startDateObj = endDateObj;
        endDateObj = tempObj;
        endDateObj.setHours(23, 59, 59, 999);
      }

      // 计算日期范围的天数差
      const daysDiff =
        Math.max(
          1,
          Math.floor(
            (endDateObj.getTime() - startDateObj.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ) + 1;
      this.logger.log(`日期范围天数: ${daysDiff}`);

      // 移除90天的限制，允许用户查询任意长度的日期范围
      // 仅保留日志记录，以便于监控特别长的查询
      if (daysDiff > 90) {
        this.logger.log(`用户查询了较长的日期范围: ${daysDiff}天，从${startDate}到${endDate}`);
      }

      // 检查Checkin_Record表是否有数据
      const recordQuery = 'SELECT COUNT(*) as count FROM Checkin_Record';
      const recordResult = await this.dataSource.query(recordQuery);
      this.logger.log(`Checkin_Record表记录数: ${recordResult[0].count}`);

      // 如果没有打卡记录，直接返回0
      if (parseInt(recordResult[0].count) === 0) {
        this.logger.warn('Checkin_Record表中没有数据，活跃人数为0');
        return 0;
      }

      // 检查指定日期范围内是否有打卡记录
      const rangeQuery = `
        SELECT COUNT(*) as count
        FROM Checkin_Record
        WHERE Completion_Time BETWEEN ? AND ?
      `;
      const rangeParams = [
        startDateStr + ' 00:00:00',
        endDateStr + ' 23:59:59',
      ];
      const rangeResult = await this.dataSource.query(rangeQuery, rangeParams);
      this.logger.log(
        `日期范围${startDateStr}至${endDateStr}内的打卡记录数: ${rangeResult[0].count}`,
      );

      if (parseInt(rangeResult[0].count) === 0) {
        this.logger.warn(`指定日期范围内没有打卡记录，活跃人数为0`);
        return 0;
      }

      // 当日期范围是单天时，直接查询该日期的打卡用户
      if (startDateStr === endDateStr) {
        this.logger.log(
          `检测到单天日期范围: ${startDateStr}，采用简化的活跃人数计算逻辑`,
        );

        // 查询指定日期的打卡用户数
        let singleDayQuery = `
          SELECT COUNT(DISTINCT cp.Phone) as active_count
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
        `;

        const singleDayParams = [startDateStr];

        if (managementType && managementType !== 'all') {
          singleDayQuery = `
            SELECT COUNT(DISTINCT cp.Phone) as active_count
            FROM Checkin_Record cr
            JOIN Customer c ON cr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            INNER JOIN Orders o ON c.ID = o.Customer_ID
            INNER JOIN Advice a ON c.ID = a.Customer_ID
            WHERE DATE(cr.Completion_Time) = ?
            AND a.Advice_Module_ID = ?
          `;
          singleDayParams.push(managementType);
        }

        this.logger.log(
          `单天模式SQL查询: ${singleDayQuery}, 参数: ${singleDayParams}`,
        );
        const singleDayResult = await this.dataSource.query(
          singleDayQuery,
          singleDayParams,
        );
        const activeUsers =
          singleDayResult && singleDayResult.length > 0
            ? parseInt(singleDayResult[0].active_count, 10)
            : 0;

        this.logger.log(`单天模式周期内活跃人数: ${activeUsers}`);
        return activeUsers;
      }

      // 多天周期计算逻辑
      // 1. 获取总参与管理的用户列表
      let userQuery = `
        SELECT c.ID as customer_id, cp.Phone as phone
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Orders o ON c.ID = o.Customer_ID
        LEFT JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const userParams = [];
      if (managementType && managementType !== 'all') {
        userQuery += ' AND a.Advice_Module_ID = ?';
        userParams.push(managementType);
      }

      userQuery += ' GROUP BY c.ID, cp.Phone';

      // 检查SQL语句
      this.logger.log(`用户查询SQL: ${userQuery}, 参数: ${JSON.stringify(userParams)}`);

      // 执行用户查询
      const users = await this.dataSource.query(userQuery, userParams);
      this.logger.log(`查询到 ${users.length} 个总参与管理用户`);

      // 如果没有用户，返回0
      if (users.length === 0) {
        this.logger.warn('未查询到任何用户数据，活跃人数为0');
        return 0;
      }

      // 日志输出前几个用户的信息，用于调试
      if (users.length > 0) {
        this.logger.log(`用户示例: ${JSON.stringify(users.slice(0, 3))}`);
      }

      // 2. 计算每个用户在选定日期范围内的打卡天数
      const endDateTimeStr = endDateObj
        .toISOString()
        .substr(0, 19)
        .replace('T', ' ');

      // 准备批量查询每个用户的打卡天数
      const userPhones = users.map((user) => user.phone);

      // 批量查询用户在时间范围内的打卡天数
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
        endDateTimeStr,
      ];
      
      this.logger.log(`查询打卡天数的日期范围: ${startDateStr} 00:00:00 - ${endDateTimeStr}`);
      
      // 检查时间范围内是否有任何打卡记录
      const timeRangeCheckQuery = `
        SELECT COUNT(*) as count
        FROM Checkin_Record
        WHERE Completion_Time BETWEEN ? AND ?
      `;
      const timeRangeCheckResult = await this.dataSource.query(
        timeRangeCheckQuery, 
        [startDateStr + ' 00:00:00', endDateTimeStr]
      );
      this.logger.log(`时间范围内的总打卡记录数: ${timeRangeCheckResult[0].count}`);
      
      const checkinResults = await this.dataSource.query(
        checkinQuery,
        checkinParams,
      );
      
      this.logger.log(`查询到 ${checkinResults.length} 个用户的打卡天数记录`);
      if (checkinResults.length > 0) {
        this.logger.log(`打卡天数示例: ${JSON.stringify(checkinResults.slice(0, 3))}`);
      }

      // 创建打卡天数的查找表
      const phoneToCheckinDays = {};
      checkinResults.forEach((result) => {
        phoneToCheckinDays[result.phone] = parseInt(result.checkin_days, 10);
      });

      // 3. 计算每个用户的打卡率，筛选活跃用户
      let activeUsers = 0;

      for (const user of users) {
        // 获取用户的打卡天数
        const checkinDays = phoneToCheckinDays[user.phone] || 0;

        // 计算打卡率 = 打卡天数 / 日期范围天数
        const checkinRate = checkinDays / daysDiff;

        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          activeUsers++;
          this.logger.debug(
            `用户 ${user.phone} 是活跃用户: 打卡率 ${(checkinRate * 100).toFixed(2)}% (${checkinDays}/${daysDiff})`,
          );
        } else {
          this.logger.debug(
            `用户 ${user.phone} 不是活跃用户: 打卡率 ${(checkinRate * 100).toFixed(2)}% (${checkinDays}/${daysDiff})`,
          );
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
   */
  async getDailyActiveUsers(managementType?: string, startDate?: string, endDate?: string): Promise<number> {
    this.logger.log(`获取日活人数: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);

    try {
      let previousDay;
      
      // 如果提供了结束日期，使用结束日期的前一天
      if (endDate) {
        const endDateObj = new Date(endDate);
        if (!isNaN(endDateObj.getTime())) {
          // 复制日期对象，避免修改原始对象
          const prevDayObj = new Date(endDateObj);
          prevDayObj.setDate(prevDayObj.getDate() - 1);
          previousDay = prevDayObj.toISOString().split('T')[0];
          this.logger.log(`使用结束日期的前一天: ${previousDay}`);
        } else {
          this.logger.warn(`结束日期无效: ${endDate}，使用当前日期的前一天`);
          // 如果结束日期无效，使用当前日期的前一天
          const date = new Date();
          date.setDate(date.getDate() - 1);
          previousDay = date.toISOString().split('T')[0];
        }
      } else {
        // 如果没有提供结束日期，使用当前日期的前一天
        const date = new Date();
        date.setDate(date.getDate() - 1);
        previousDay = date.toISOString().split('T')[0];
      }

      this.logger.log(`获取日期: ${previousDay} 的活跃用户数`);

      // 首先检查 Checkin_Record 表中是否有数据
      const recordQuery = 'SELECT COUNT(*) as count FROM Checkin_Record';
      const recordResult = await this.dataSource.query(recordQuery);
      this.logger.log(`Checkin_Record表记录数: ${recordResult[0].count}`);

      // 如果没有打卡记录，直接返回0
      if (parseInt(recordResult[0].count) === 0) {
        this.logger.warn(`Checkin_Record表中没有数据，日活人数为0`);
        return 0;
      }

      // 检查指定日期是否有打卡记录
      const dayCheckQuery = `SELECT COUNT(*) as count FROM Checkin_Record WHERE DATE(Completion_Time) = ?`;
      const dayCheckResult = await this.dataSource.query(dayCheckQuery, [
        previousDay,
      ]);
      this.logger.log(
        `${previousDay} 日期的打卡记录数: ${dayCheckResult[0].count}`,
      );

      // 检查Checkin_Record表的总体状态
      const recentRecordsQuery = `
        SELECT DATE(Completion_Time) as date, COUNT(*) as count 
        FROM Checkin_Record 
        GROUP BY DATE(Completion_Time) 
        ORDER BY date DESC 
        LIMIT 5
      `;
      const recentRecords = await this.dataSource.query(recentRecordsQuery);
      this.logger.log(`最近5天的打卡记录分布: ${JSON.stringify(recentRecords)}`);

      // 如果指定日期没有打卡记录，直接返回0
      if (parseInt(dayCheckResult[0].count) === 0) {
        this.logger.warn(`${previousDay} 没有打卡记录，日活人数为0`);
        return 0;
      }

      // 查询指定日期的打卡用户数
      let query;
      const params = [previousDay];

      // 如果指定了管理类型，需要关联到 Advice 表进行筛选
      if (managementType && managementType !== 'all') {
        query = `
          SELECT COUNT(DISTINCT c.ID) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          LEFT JOIN Orders o ON c.ID = o.Customer_ID
          LEFT JOIN Advice a ON c.ID = a.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_User_ID IS NOT NULL
          AND a.Advice_Module_ID = ?
        `;
        params.push(managementType);
      } else {
        // 如果没有指定管理类型，仅检查是否有打卡
        query = `
          SELECT COUNT(DISTINCT c.ID) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          LEFT JOIN Orders o ON c.ID = o.Customer_ID
          LEFT JOIN Advice a ON c.ID = a.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_User_ID IS NOT NULL
        `;
      }

      this.logger.log(`SQL查询: ${query}, 参数: ${params}`);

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
      // 检查Customer表是否有数据
      const customerQuery = 'SELECT COUNT(*) as count FROM Customer';
      const customerResult = await this.dataSource.query(customerQuery);
      this.logger.log(`Customer表记录数: ${customerResult[0].count}`);

      if (parseInt(customerResult[0].count) === 0) {
        this.logger.warn('Customer表没有数据，返回默认性别分布');
        return [
          { gender: 'M', count: 0 },
          { gender: 'F', count: 0 },
        ];
      }

      // 检查Customer表的性别分布
      const genderCheckQuery = `
        SELECT gender, COUNT(*) as count
        FROM Customer
        GROUP BY gender
      `;
      const genderDistribution = await this.dataSource.query(genderCheckQuery);
      this.logger.log(`Customer表的性别分布: ${JSON.stringify(genderDistribution)}`);

      // 尝试获取参与管理的用户的性别分布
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

      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
      }

      query += ' GROUP BY CASE WHEN c.gender = \'男\' OR c.gender = \'M\' THEN \'M\' WHEN c.gender = \'女\' OR c.gender = \'F\' THEN \'F\' ELSE \'O\' END';

      const params = managementType && managementType !== 'all' ? [managementType] : [];
      this.logger.log(`SQL查询: ${query}, 参数: ${params}`);

      const result = await this.dataSource.query(query, params);
      this.logger.debug(`性别分布查询结果: ${JSON.stringify(result)}`);

      // 如果查询结果为空，说明没有符合条件的数据，返回默认分布
      if (!result || result.length === 0) {
        this.logger.warn('没有符合条件的性别分布数据，返回默认分布');
        return [
          { gender: 'M', count: 0 },
          { gender: 'F', count: 0 },
        ];
      }

      // 处理查询结果，确保返回M和F两个性别的数据
      const malePart = result.find(r => r.gender === 'M');
      const femalePart = result.find(r => r.gender === 'F');

      const maleCount = malePart ? parseInt(malePart.count, 10) : 0;
      const femaleCount = femalePart ? parseInt(femalePart.count, 10) : 0;

      // 按格式整理结果
      const processedResult = [
        { gender: 'M', count: maleCount },
        { gender: 'F', count: femaleCount },
      ];

      this.logger.log(`处理后的性别分布: ${JSON.stringify(processedResult)}`);
      return processedResult;
    } catch (error) {
      this.logger.error(`获取性别分布失败: ${error.message}`, error.stack);
      // 发生错误时返回默认值
      return [
        { gender: 'M', count: 0 },
        { gender: 'F', count: 0 },
      ];
    }
  }
}

