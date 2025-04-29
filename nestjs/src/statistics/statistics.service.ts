import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Advice } from '../advice/entities/advice.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);

  constructor(private dataSource: DataSource) {}

  // 获取总参与管理数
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
        SELECT COUNT(DISTINCT o.UserID) as count
        FROM Orders o
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];

      if (managementType && managementType !== 'all') {
        adviceCheckQuery += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      const adviceResult = await this.dataSource.query(
        adviceCheckQuery,
        params,
      );
      this.logger.log(`有效建议关联数: ${adviceResult[0].count}`);

      // 完整查询
      let query = `
        SELECT COUNT(DISTINCT c.ID) as total
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
      }

      this.logger.log(`最终SQL查询: ${query}, 参数: ${params}`);

      const result = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(result)}`);

      // 如果结果为0但各表有数据，可能是JOIN条件有问题，尝试简化查询
      let totalUsers =
        result && result.length > 0 ? parseInt(result[0].total, 10) : 0;

      if (totalUsers === 0 && customerCount[0].count !== '0') {
        this.logger.warn('JOIN查询结果为0，尝试使用单表查询作为备选');

        // 备选方案：使用Customer表的数据
        totalUsers = parseInt(customerResult[0].total, 10);
        this.logger.log(`使用Customer表数据作为备选结果: ${totalUsers}`);
      }

      this.logger.log(`总参与管理数计算结果: ${totalUsers}`);
      return totalUsers;
    } catch (error) {
      this.logger.error(`获取总参与管理数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  // 获取周期内活跃人数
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
            INNER JOIN Orders o ON c.customer_id = o.UserID
            INNER JOIN Advice a ON o.OrderID = a.OrderID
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
      // 1. 获取所有用户及其首次健康建议日期
      const userQuery = `
        SELECT c.ID as customer_id, cp.Phone as phone, MIN(a.datetime) AS first_advice_date
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        ${managementType && managementType !== 'all' ? 'WHERE a.Advice_Module_ID = ?' : ''}
        GROUP BY c.ID, cp.Phone
      `;

      const userParams = [];
      if (managementType && managementType !== 'all') {
        userParams.push(managementType);
      }

      const users = await this.dataSource.query(userQuery, userParams);
      this.logger.log(`查询到 ${users.length} 个用户`);

      // 如果没有用户，返回0
      if (users.length === 0) {
        this.logger.warn('未查询到任何用户数据，活跃人数为0');
        return 0;
      }

      // 日志输出前几个用户的信息，用于调试
      if (users.length > 0) {
        this.logger.log(`用户示例: ${JSON.stringify(users.slice(0, 3))}`);
      }

      // 2. 计算每个用户的打卡率，筛选活跃用户
      let activeUsers = 0;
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
      const checkinResults = await this.dataSource.query(
        checkinQuery,
        checkinParams,
      );

      // 创建打卡天数的查找表
      const phoneToCheckinDays = {};
      checkinResults.forEach((result) => {
        phoneToCheckinDays[result.phone] = parseInt(result.checkin_days, 10);
      });

      // 计算每个用户的打卡率
      for (const user of users) {
        // 计算存活天数
        const firstAdviceDate = new Date(user.first_advice_date);
        let survivalDays;

        if (firstAdviceDate < startDateObj) {
          // 如果用户首次建议时间早于开始日期，存活天数就是选择的时间范围
          survivalDays = daysDiff;
        } else {
          // 如果用户首次建议时间晚于开始日期，存活天数是从首次建议到结束日期的天数
          survivalDays =
            Math.floor(
              (endDateObj.getTime() - firstAdviceDate.getTime()) /
                (1000 * 60 * 60 * 24),
            ) + 1;
        }

        // 确保存活天数至少为1天
        survivalDays = Math.max(1, survivalDays);

        // 获取用户的打卡天数
        const checkinDays = phoneToCheckinDays[user.phone] || 0;

        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;

        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          activeUsers++;
          this.logger.debug(
            `用户 ${user.phone} 是活跃用户: 打卡率 ${(checkinRate * 100).toFixed(2)}% (${checkinDays}/${survivalDays})`,
          );
        } else {
          this.logger.debug(
            `用户 ${user.phone} 不是活跃用户: 打卡率 ${(checkinRate * 100).toFixed(2)}% (${checkinDays}/${survivalDays})`,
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

  // 获取日活人数
  async getDailyActiveUsers(managementType?: string): Promise<number> {
    this.logger.log(`获取日活人数: managementType=${managementType}`);

    try {
      // 计算前一天的日期
      const date = new Date();
      date.setDate(date.getDate() - 1);
      const previousDay = date.toISOString().split('T')[0];

      this.logger.log(`获取前一天日期: ${previousDay}`);

      // 首先检查 Checkin_Record 表中是否有数据
      const recordQuery = 'SELECT COUNT(*) as count FROM Checkin_Record';
      const recordResult = await this.dataSource.query(recordQuery);
      this.logger.log(`Checkin_Record表记录数: ${recordResult[0].count}`);

      // 如果没有打卡记录，直接返回0
      if (parseInt(recordResult[0].count) === 0) {
        this.logger.warn(`Checkin_Record表中没有数据，日活人数为0`);
        return 0;
      }

      // 检查前一天是否有打卡记录
      const dayCheckQuery = `SELECT COUNT(*) as count FROM Checkin_Record WHERE DATE(Completion_Time) = ?`;
      const dayCheckResult = await this.dataSource.query(dayCheckQuery, [
        previousDay,
      ]);
      this.logger.log(
        `${previousDay} 日期的打卡记录数: ${dayCheckResult[0].count}`,
      );

      // 如果前一天没有打卡记录，直接返回0
      if (parseInt(dayCheckResult[0].count) === 0) {
        this.logger.warn(`${previousDay} 没有打卡记录，日活人数为0`);
        return 0;
      }

      // 查询当天的打卡用户数
      let query;
      const params = [previousDay];

      // 如果指定了管理类型，需要关联到 Advice 表进行筛选
      if (managementType && managementType !== 'all') {
        query = `
          SELECT COUNT(DISTINCT cp.Phone) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          INNER JOIN Orders o ON c.ID = o.Customer_ID
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          WHERE DATE(cr.Completion_Time) = ?
          AND a.Advice_Module_ID = ?
        `;
        params.push(managementType);
      } else {
        // 如果没有指定管理类型，直接查询打卡记录
        query = `
          SELECT COUNT(DISTINCT cp.Phone) as daily_active
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE DATE(cr.Completion_Time) = ?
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

  // 获取性别分布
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
        WHERE gender IN ('男', '女', 'M', 'F')
        GROUP BY gender
      `;
      const genderCheckResult = await this.dataSource.query(genderCheckQuery);
      this.logger.log(
        `Customer表的性别分布: ${JSON.stringify(genderCheckResult)}`,
      );

      // 使用与 getTotalUsers 完全相同的条件查询性别分布
      let query = `
        SELECT 
          c.gender AS original_gender,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          COUNT(DISTINCT c.ID) AS count
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];

      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      query += ' GROUP BY c.gender';

      this.logger.log(`SQL查询: ${query}, 参数: ${params}`);

      const rows = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(rows)}`);

      // 确保返回结果包含男性和女性
      const result = [
        { gender: 'M', count: 0 },
        { gender: 'F', count: 0 },
      ];

      // 处理查询结果
      if (rows && rows.length > 0) {
        rows.forEach((row) => {
          if (row.gender === 'M' || row.original_gender === '男') {
            result[0].count = parseInt(row.count, 10);
          } else if (row.gender === 'F' || row.original_gender === '女') {
            result[1].count = parseInt(row.count, 10);
          }
        });
      } else {
        // 如果JOIN查询没有结果，使用简化查询
        this.logger.warn('JOIN查询没有结果，尝试使用简化查询');

        const simpleQuery = `
          SELECT 
            gender AS original_gender,
            CASE 
              WHEN gender = '男' THEN 'M'
              WHEN gender = '女' THEN 'F'
              ELSE gender 
            END AS gender,
            COUNT(*) AS count
          FROM Customer
          WHERE gender IN ('男', '女', 'M', 'F')
          GROUP BY gender
        `;

        const simpleRows = await this.dataSource.query(simpleQuery);
        this.logger.log(`简化查询结果: ${JSON.stringify(simpleRows)}`);

        if (simpleRows && simpleRows.length > 0) {
          simpleRows.forEach((row) => {
            if (row.gender === 'M' || row.original_gender === '男') {
              result[0].count = parseInt(row.count, 10);
            } else if (row.gender === 'F' || row.original_gender === '女') {
              result[1].count = parseInt(row.count, 10);
            }
          });
        }
      }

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

    return users.map((user) => {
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
        this.logger.debug(
          `团检组织名称过长，已截断: ${originalName} -> ${user.check_group_name}`,
        );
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
          c.ID,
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
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
        LEFT JOIN (
          SELECT DISTINCT or_r.OrderID, rev.ReportURL 
          FROM Order_Review or_r
          JOIN Review rev ON or_r.ReviewID = rev.reviewId
        ) r ON o.OrderID = r.OrderID
        LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
        LEFT JOIN Summary s ON os.SummaryID = s.summaryID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      const params = [];

      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
        params.push(managementType);
      }

      query +=
        ' GROUP BY c.ID, c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name';

      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);

      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个用户详情`);

      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(users);

      return processedUsers;
    } catch (error) {
      this.logger.error(
        `获取总参与管理用户详情失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  // 获取活跃用户详情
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
      const daysDiff =
        Math.max(
          1,
          Math.floor(
            (endDateObj.getTime() - startDateObj.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ) + 1;
      this.logger.log(`日期范围天数: ${daysDiff}`);

      // 当日期范围是单天时，直接查询该日期的打卡用户
      if (startDateStr === endDateStr) {
        this.logger.log(
          `检测到单天日期范围: ${startDateStr}，采用简化的活跃用户详情查询逻辑`,
        );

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
            cp.Phone as phone,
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
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name,
            '100%' as checkin_rate,
            1 as checkin_days,
            1 as survival_days
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          INNER JOIN Orders o ON c.ID = o.Customer_ID
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN (
            SELECT DISTINCT or_r.OrderID, rev.ReportURL 
            FROM Order_Review or_r
            JOIN Review rev ON or_r.ReviewID = rev.reviewId
          ) r ON o.OrderID = r.OrderID
          LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
          LEFT JOIN Summary s ON os.SummaryID = s.summaryID
          WHERE DATE(cr.Completion_Time) = ?
        `;

        const params = [startDateStr];

        if (managementType && managementType !== 'all') {
          query += ' AND la.Advice_Module_ID = ?';
          params.push(managementType);
        }

        query +=
          ' GROUP BY c.name, cp.Phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name';

        this.logger.debug(`单天模式SQL查询: ${query}, 参数: ${params}`);
        const users = await this.dataSource.query(query, params);
        this.logger.log(`单天模式查询到 ${users.length} 个活跃用户详情`);

        // 处理团检组织信息
        const processedUsers = this.processCheckGroupInfo(users);

        if (processedUsers.length > 0) {
          this.logger.debug(
            `第一个用户数据示例: ${JSON.stringify(processedUsers[0])}`,
          );
          // 检查order_time字段是否存在
          if (processedUsers[0].order_time) {
            this.logger.debug(
              `订单时间字段存在，格式: ${processedUsers[0].order_time}`,
            );
          } else {
            this.logger.warn(`订单时间字段不存在!`);
          }

          // 检查order_type字段是否存在
          if (processedUsers[0].order_type) {
            this.logger.debug(
              `订单类型字段存在，值: ${processedUsers[0].order_type}`,
            );
          } else {
            this.logger.warn(`订单类型字段不存在!`);
          }

          // 检查check_group_name字段是否存在
          if (processedUsers[0].check_group_name) {
            this.logger.debug(
              `团检组织字段存在，值: ${processedUsers[0].check_group_name}`,
            );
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
          c.ID AS customer_id,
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
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name,
          MIN(a.datetime) AS first_advice_date
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
        LEFT JOIN Summary s ON os.SummaryID = s.summaryID
        ${managementType && managementType !== 'all' ? 'WHERE la.Advice_Module_ID = ?' : ''}
        GROUP BY c.ID, c.name, c.phone, gender, age, order_time, order_type, check_group_name, module_name, manager_name, doctor_name`;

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
          survivalDays =
            Math.floor(
              (endDateObj.getTime() - firstAdviceDate.getTime()) /
                (1000 * 60 * 60 * 24),
            ) + 1;
        }

        // 确保存活天数至少为1天
        survivalDays = Math.max(1, survivalDays);

        // 查询用户在时间范围内的打卡天数
        const checkinQuery = `
          SELECT COUNT(DISTINCT DATE(cr.Completion_Time)) as checkin_days
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE cp.Phone = ?
          AND cr.Completion_Time BETWEEN ? AND ?
        `;

        // 调整结束日期为当天23:59:59以包含整天
        const endDateTime = new Date(endDateStr);
        endDateTime.setHours(23, 59, 59, 999);
        const endDateTimeStr = endDateTime
          .toISOString()
          .substr(0, 19)
          .replace('T', ' ');

        const checkinParams = [
          user.phone,
          startDateStr + ' 00:00:00',
          endDateTimeStr,
        ];
        const checkinResult = await this.dataSource.query(
          checkinQuery,
          checkinParams,
        );
        const checkinDays = parseInt(checkinResult[0].checkin_days, 10);

        // 计算打卡率
        const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;

        // 打卡率 >= 70% 的用户计为活跃用户
        if (checkinRate >= 0.7) {
          // 转换性别格式
          user.gender =
            user.gender === '男'
              ? 'M'
              : user.gender === '女'
                ? 'F'
                : user.gender;

          // 添加打卡率信息
          user.checkin_rate = (checkinRate * 100).toFixed(2) + '%';
          user.checkin_days = checkinDays;
          user.survival_days = survivalDays;

          activeUsers.push(user);
        }
      }

      if (activeUsers.length > 0) {
        this.logger.debug(
          `第一个用户数据示例: ${JSON.stringify(activeUsers[0])}`,
        );
        // 检查order_time字段是否存在
        if (activeUsers[0].order_time) {
          this.logger.debug(
            `订单时间字段存在，格式: ${activeUsers[0].order_time}`,
          );
        } else {
          this.logger.warn(`订单时间字段不存在!`);
        }

        // 检查order_type字段是否存在
        if (activeUsers[0].order_type) {
          this.logger.debug(
            `订单类型字段存在，值: ${activeUsers[0].order_type}`,
          );
        } else {
          this.logger.warn(`订单类型字段不存在!`);
        }

        // 检查check_group_name字段是否存在
        if (activeUsers[0].check_group_name) {
          this.logger.debug(
            `团检组织字段存在，值: ${activeUsers[0].check_group_name}`,
          );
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
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name
        FROM Checkin_Record cr
        INNER JOIN Customer c ON cr.phone = c.phone
        LEFT JOIN Orders o ON c.ID = o.Customer_ID
        LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
        LEFT JOIN Summary s ON os.SummaryID = s.summaryID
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
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name
          FROM Checkin_Record cr
          INNER JOIN Customer c ON cr.phone = c.phone
          INNER JOIN Orders o ON c.ID = o.Customer_ID
          INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          INNER JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN Review r ON o.OrderID = r.OrderID
          LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
          LEFT JOIN Summary s ON os.SummaryID = s.summaryID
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
  async getUserDetailsByGender(
    gender?: string,
    managementType?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取按性别筛选的用户详情: gender=${gender}, managementType=${managementType}`,
    );

    try {
      // 将英文性别转换为中文
      const chineseGender =
        gender === 'M' ? '男' : gender === 'F' ? '女' : gender;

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
          GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') AS diagnosis_name
        FROM Customer c
        INNER JOIN Orders o ON c.ID = o.Customer_ID
        INNER JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
        INNER JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
        LEFT JOIN Summary s ON os.SummaryID = s.summaryID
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
      this.logger.log(
        `查询到 ${users.length} 个性别为 ${chineseGender} 的用户详情`,
      );

      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(users);

      return processedUsers;
    } catch (error) {
      this.logger.error(
        `获取按性别筛选的用户详情失败: ${error.message}`,
        error.stack,
      );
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
  async getUserCheckinReportData(
    startDate?: string,
    endDate?: string,
    phone?: string,
    name?: string,
  ): Promise<any[]> {
    this.logger.log(
      `获取用户打卡报表数据: startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`,
    );

    try {
      // 检查是否至少提供了手机号或名称中的一个
      if (!phone && !name) {
        this.logger.warn('未提供手机号或姓名，无法查询用户信息');
        return [];
      }

      // 如果未提供开始日期，默认使用当前月份的第一天
      if (!startDate) {
        const now = new Date();
        startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        this.logger.log(`未提供开始日期，使用默认值: ${startDate}`);
      }

      // 如果未提供结束日期，默认使用当前日期
      if (!endDate) {
        const now = new Date();
        endDate = now.toISOString().split('T')[0];
        this.logger.log(`未提供结束日期，使用默认值: ${endDate}`);
      }

      // 验证日期格式
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
      ) {
        this.logger.error(
          `日期格式无效: startDate=${startDate}, endDate=${endDate}`,
        );
        throw new Error('Invalid date format. Must be YYYY-MM-DD');
      }

      // 解析日期范围
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      // 验证日期范围的有效性
      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.error(
          `日期无效: startDate=${startDate}, endDate=${endDate}`,
        );
        throw new Error('Invalid date values');
      }

      // 确保开始日期不晚于结束日期
      if (startDateObj > endDateObj) {
        this.logger.warn(`开始日期晚于结束日期，交换日期值`);
        const temp = startDate;
        startDate = endDate;
        endDate = temp;
      }

      endDateObj.setHours(23, 59, 59, 999); // 设置为当天结束时间

      // 计算日期范围内的天数
      const daysDiff =
        Math.max(
          1,
          Math.floor(
            (endDateObj.getTime() - startDateObj.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        ) + 1;
      this.logger.log(`日期范围天数: ${daysDiff}`);

      // 限制日期范围最大为 90 天，避免查询过大的数据
      if (daysDiff > 90) {
        this.logger.warn(`日期范围超过90天，限制为90天`);
        startDateObj.setDate(endDateObj.getDate() - 89);
        startDate = startDateObj.toISOString().split('T')[0];
      }

      // 构建基础查询
      let userQuery = `
        SELECT DISTINCT
          c.name,
          c.phone,
          c.ID,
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
        this.logger.warn(`未找到符合条件的用户: phone=${phone}, name=${name}`);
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
        this.logger.log(`处理用户 ${user.name} (${user.phone}) 的打卡数据`);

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
          LEFT JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
          LEFT JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
          JOIN Customer c ON cg.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE cp.Phone = ?
        `;

        let goals = [];
        try {
          goals = await this.dataSource.query(goalsQuery, [user.phone]);
          this.logger.log(`查询到 ${goals.length} 个打卡目标`);
        } catch (error) {
          this.logger.error(`获取用户打卡目标失败: ${error.message}`);
          goals = [];
        }

        // 为日期范围内的每一天生成打卡数据
        for (let i = 0; i < dateRange.length; i++) {
          const date = dateRange[i];
          const formattedDate = date.replace(/-/g, '/');

          // 获取当天打卡记录
          let records = [];
          try {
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
              JOIN
                Customer c ON cr.Customer_ID = c.ID
              JOIN
                Customer_Phone cp ON c.ID = cp.Customer_ID
              WHERE 
                cp.Phone = ?
                AND DATE(cr.Completion_Time) = ?
              ORDER BY
                cr.Completion_Time ASC
            `;

            records = await this.dataSource.query(recordsQuery, [
              user.phone,
              date,
            ]);
          } catch (error) {
            this.logger.error(`获取用户打卡记录失败: ${error.message}`);
            records = [];
          }

          // 获取饮食记录
          let dietRecords = [];
          try {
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
              JOIN 
                Customer c ON dr.Customer_ID = c.ID
              JOIN 
                Customer_Phone cp ON c.ID = cp.Customer_ID
              LEFT JOIN 
                Meal_Type mt ON dr.meal_type_id = mt.id
              WHERE 
                cp.Phone = ?
                AND DATE(dr.record_time) = ?
              ORDER BY
                dr.record_time ASC
            `;

            dietRecords = await this.dataSource.query(dietQuery, [
              user.phone,
              date,
            ]);
          } catch (error) {
            this.logger.error(`获取用户饮食记录失败: ${error.message}`);
            dietRecords = [];
          }

          // 获取当天饮食总摄入量
          let totalCaloriesIn = 0;
          try {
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
            totalCaloriesIn = totalCaloriesInResult[0]?.total_calories || 0;
          } catch (error) {
            this.logger.error(`获取饮食总摄入量失败: ${error.message}`);
          }

          // 获取当天运动总消耗量
          let totalCaloriesOut = 0;
          try {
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
            totalCaloriesOut = totalCaloriesOutResult[0]?.total_calories || 0;
          } catch (error) {
            this.logger.error(`获取运动总消耗量失败: ${error.message}`);
          }

          // 格式化运动目标
          const exerciseGoals = goals
            .filter(
              (goal) =>
                goal.Checkin_Type_Name && goal.Checkin_Type_Name !== '饮食',
            )
            .map((goal) => {
              let goalText = `每天${goal.Checkin_Type_Name || '运动'}`;

              switch (goal.comparison_operator) {
                case '=':
                  goalText += `=${goal.Quantity} ${goal.Unit_Name || '次'}`;
                  break;
                case '>=':
                  goalText += `>=${goal.Quantity} ${goal.Unit_Name || '次'}`;
                  break;
                case '<=':
                  goalText += `<=${goal.Quantity} ${goal.Unit_Name || '次'}`;
                  break;
                default:
                  goalText += ` ${goal.Quantity} ${goal.Unit_Name || '次'}`;
              }

              return goalText;
            });

          // 格式化饮食目标
          const dietGoals = goals
            .filter((goal) => goal.Checkin_Type_Name === '饮食')
            .map((goal) => {
              let goalText = `每日饮食摄入`;

              switch (goal.comparison_operator) {
                case '=':
                  goalText += `等于 ${goal.Quantity} ${goal.Unit_Name || '千卡'}`;
                  break;
                case '>=':
                  goalText += `大于等于 ${goal.Quantity} ${goal.Unit_Name || '千卡'}`;
                  break;
                case '<=':
                  goalText += `小于等于 ${goal.Quantity} ${goal.Unit_Name || '千卡'}`;
                  break;
                default:
                  goalText += ` ${goal.Quantity} ${goal.Unit_Name || '千卡'}`;
              }

              return goalText;
            });

          // 格式化打卡记录
          const exerciseRecords = records.map((record) => {
            const recordText = `打卡${record.Checkin_Type_Name || '运动'} ${record.Quantity || 0} ${record.Unit_Name || '次'}，消耗 ${record.calories || 0} 千卡 ${record.Completion_Time || ''}`;
            return recordText;
          });

          // 格式化饮食记录
          let dietRecordsText = '';
          if (dietRecords.length > 0) {
            try {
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
                records.forEach((record) => {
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

                if (
                  mealType !==
                  Object.keys(mealGroups)[Object.keys(mealGroups).length - 1]
                ) {
                  dietRecordsText += `\n`;
                }
              }
            } catch (error) {
              this.logger.error(`格式化饮食记录失败: ${error.message}`);
              dietRecordsText = '格式化饮食记录时出错';
            }
          }

          // 添加到报表数据
          reportData.push({
            serialNumber: i + 1, // 序号是正序的，最早日期序号是最小的(1)
            date: formattedDate,
            exerciseGoals:
              exerciseGoals.length > 0 ? exerciseGoals : ['暂无运动目标'],
            exerciseRecords:
              exerciseRecords.length > 0 ? exerciseRecords : ['今日无运动记录'],
            dietGoals: dietGoals.length > 0 ? dietGoals : ['暂无饮食目标'],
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
      // 返回一个空数组而不是抛出错误，以避免前端崩溃
      return [];
    }
  }

  // 获取每日打卡客户列表
  async getDailyCheckinList(
    startDate?: string,
    endDate?: string,
    checkinType?: string,
  ): Promise<any> {
    this.logger.log(
      `获取每日打卡客户列表: startDate=${startDate}, endDate=${endDate}, checkinType=${checkinType}`,
    );

    try {
      // 如果未提供开始日期，默认使用7天前的日期
      if (!startDate) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // 获取7天前的日期（包括今天）
        startDate = sevenDaysAgo.toISOString().split('T')[0];
        this.logger.log(`未提供开始日期，使用默认值: ${startDate}`);
      }

      // 如果未提供结束日期，默认使用当前日期
      if (!endDate) {
        const now = new Date();
        endDate = now.toISOString().split('T')[0];
        this.logger.log(`未提供结束日期，使用默认值: ${endDate}`);
      }

      // 验证日期格式
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
      ) {
        this.logger.error(
          `日期格式无效: startDate=${startDate}, endDate=${endDate}`,
        );
        throw new Error('Invalid date format. Must be YYYY-MM-DD');
      }

      // 解析日期范围
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      // 验证日期范围的有效性
      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.error(
          `日期无效: startDate=${startDate}, endDate=${endDate}`,
        );
        throw new Error('Invalid date values');
      }

      // 确保开始日期不晚于结束日期
      if (startDateObj > endDateObj) {
        this.logger.warn(`开始日期晚于结束日期，交换日期值`);
        const temp = startDate;
        startDate = endDate;
        endDate = temp;
      }

      // 生成日期范围数组
      const dateRange = [];
      const currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        dateRange.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
      }

      // 获取每日打卡数统计
      const dailyCheckinStats = [];

      // 为每一天获取打卡记录
      for (const date of dateRange) {
        const startOfDay = `${date} 00:00:00`;
        const endOfDay = `${date} 23:59:59`;

        // 如果是饮食类型查询，确保正确查询Diet_Record表
        if (checkinType === 'diet') {
          const dietQuery = `
            SELECT 
              DATE(dr.record_time) as diet_date,
              COUNT(*) as diet_count,
              COUNT(DISTINCT cp.Phone) as diet_users
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE dr.record_time BETWEEN ? AND ?
            GROUP BY diet_date
          `;

          this.logger.log(`执行饮食记录查询: ${dietQuery}`);
          const dietResult = await this.dataSource.query(dietQuery, [
            startOfDay,
            endOfDay,
          ]);
          this.logger.log(`饮食记录查询结果: ${JSON.stringify(dietResult)}`);

          if (dietResult && dietResult.length > 0) {
            dailyCheckinStats.push({
              date,
              totalUsers: parseInt(dietResult[0].diet_users || 0, 10),
              exerciseCount: 0,
              exerciseUsers: 0,
              dietCount: parseInt(dietResult[0].diet_count || 0, 10),
              dietUsers: parseInt(dietResult[0].diet_users || 0, 10),
            });
          } else {
            // 如果当天没有饮食记录，添加零值统计
            dailyCheckinStats.push({
              date,
              totalUsers: 0,
              exerciseCount: 0,
              exerciseUsers: 0,
              dietCount: 0,
              dietUsers: 0,
            });
          }
          continue; // 跳过后面的打卡记录查询
        }

        // 构建查询 - 查询当天的打卡统计（非饮食类型查询）
        const query = `
          SELECT 
            DATE(cr.Completion_Time) as checkin_date,
            COUNT(DISTINCT cp.Phone) as total_users,
            SUM(CASE 
              WHEN ct.ID IN (1, 2, 8, 18) THEN 1 
              ELSE 0 
            END) as exercise_count,
            COUNT(DISTINCT CASE 
              WHEN ct.ID IN (1, 2, 8, 18) THEN cp.Phone 
              END) as exercise_users,
            SUM(CASE 
              WHEN ct.ID = 4 THEN 1 
              ELSE 0 
            END) as diet_count,
            COUNT(DISTINCT CASE 
              WHEN ct.ID = 4 THEN cp.Phone 
              END) as diet_users,
            GROUP_CONCAT(DISTINCT ct.ID) as type_ids
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
          WHERE cr.Completion_Time BETWEEN ? AND ?
          GROUP BY checkin_date
        `;

        this.logger.log(`执行每日统计查询: ${query}`);

        const result = await this.dataSource.query(query, [
          startOfDay,
          endOfDay,
        ]);
        this.logger.log(`查询结果: ${JSON.stringify(result)}`);

        if (result && result.length > 0) {
          // 打卡记录存在
          this.logger.log(`当天有打卡记录，类型IDs: ${result[0].type_ids}`);

          // 合并饮食数据
          let dietCount = parseInt(result[0].diet_count || 0, 10);
          let dietUsers = parseInt(result[0].diet_users || 0, 10);

          // 如果Diet_Record表有当天的饮食记录，则添加到统计数据中
          // 查询Diet_Record表中的当天饮食记录数据
          const dietQuery = `
            SELECT 
              DATE(dr.record_time) as diet_date,
              COUNT(*) as diet_count,
              COUNT(DISTINCT cp.Phone) as diet_users
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE dr.record_time BETWEEN ? AND ?
            GROUP BY diet_date
          `;

          this.logger.log(`执行饮食记录查询: ${dietQuery}`);

          const dietResult = await this.dataSource.query(dietQuery, [
            startOfDay,
            endOfDay,
          ]);
          this.logger.log(`饮食记录查询结果: ${JSON.stringify(dietResult)}`);

          if (dietResult && dietResult.length > 0) {
            dietCount += parseInt(dietResult[0].diet_count || 0, 10);
            dietUsers += parseInt(dietResult[0].diet_users || 0, 10);
            this.logger.log(
              `添加饮食记录: 记录数 ${dietResult[0].diet_count}, 用户数 ${dietResult[0].diet_users}`,
            );
          }

          dailyCheckinStats.push({
            date,
            totalUsers:
              parseInt(result[0].total_users || 0, 10) +
              (dietResult && dietResult.length > 0
                ? parseInt(dietResult[0].diet_users || 0, 10)
                : 0),
            exerciseCount: parseInt(result[0].exercise_count || 0, 10),
            exerciseUsers: parseInt(result[0].exercise_users || 0, 10),
            dietCount: dietCount,
            dietUsers: dietUsers,
          });
        } else if (checkinType !== 'exercise') {
          // 查询是否有饮食记录，但没有打卡记录（只对非运动类型查询执行此操作）
          const dietQuery = `
            SELECT 
              DATE(dr.record_time) as diet_date,
              COUNT(*) as diet_count,
              COUNT(DISTINCT cp.Phone) as diet_users
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE dr.record_time BETWEEN ? AND ?
            GROUP BY diet_date
          `;

          this.logger.log(`检查是否有饮食记录: ${dietQuery}`);
          const dietResult = await this.dataSource.query(dietQuery, [
            startOfDay,
            endOfDay,
          ]);

          if (dietResult && dietResult.length > 0) {
            // 只有饮食记录没有打卡记录
            this.logger.log(`${date} 只有饮食记录，没有打卡记录`);
            dailyCheckinStats.push({
              date,
              totalUsers: parseInt(dietResult[0].diet_users || 0, 10),
              exerciseCount: 0,
              exerciseUsers: 0,
              dietCount: parseInt(dietResult[0].diet_count || 0, 10),
              dietUsers: parseInt(dietResult[0].diet_users || 0, 10),
            });
          } else {
            // 如果当天没有打卡记录和饮食记录，添加零值统计
            this.logger.log(`${date}没有打卡记录和饮食记录，添加零值`);
            dailyCheckinStats.push({
              date,
              totalUsers: 0,
              exerciseCount: 0,
              exerciseUsers: 0,
              dietCount: 0,
              dietUsers: 0,
            });
          }
        } else {
          // 如果是运动查询且没有数据，添加零值统计
          this.logger.log(`${date}没有运动打卡记录，添加零值`);
          dailyCheckinStats.push({
            date,
            totalUsers: 0,
            exerciseCount: 0,
            exerciseUsers: 0,
            dietCount: 0,
            dietUsers: 0,
          });
        }
      }

      // 获取每日打卡用户详情
      const dailyCheckinUsers = [];

      for (const date of dateRange) {
        const startOfDay = `${date} 00:00:00`;
        const endOfDay = `${date} 23:59:59`;

        let typeCondition = '';
        if (checkinType === 'exercise') {
          typeCondition = ' AND ct.ID IN (1, 2, 8, 18)'; // 走路、跑步、跳绳、快走
        } else if (checkinType === 'diet') {
          // 对于饮食查询，应该完全使用Diet_Record表，不应依赖Checkin_Record表
          const dietUserQuery = `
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
              NULL as exercise_times,
              GROUP_CONCAT(DISTINCT dr.record_time ORDER BY dr.record_time DESC SEPARATOR ',') as diet_times,
              'false' as has_exercise,
              'true' as has_diet
            FROM Diet_Record dr
            JOIN Customer c ON dr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE DATE(dr.record_time) = ?
            AND cp.Phone NOT IN (
              SELECT DISTINCT cp2.Phone
              FROM Checkin_Record cr 
              JOIN Customer c2 ON cr.Customer_ID = c2.ID
              JOIN Customer_Phone cp2 ON c2.ID = cp2.Customer_ID
              WHERE DATE(cr.Completion_Time) = ? AND (
                cr.Checkin_Type_ID = 4 OR 
                cp2.Phone IN (
                  SELECT DISTINCT cp3.Phone 
                  FROM Diet_Record dr2
                  JOIN Customer c3 ON dr2.Customer_ID = c3.ID
                  JOIN Customer_Phone cp3 ON c3.ID = cp3.Customer_ID
                  WHERE DATE(dr2.record_time) = DATE(?)
                )
              )
            )
            GROUP BY c.ID, c.name, cp.Phone, gender, age
            ORDER BY c.name
          `;
          this.logger.log(`执行饮食用户查询: ${dietUserQuery}`);
          const dietUsers = await this.dataSource.query(dietUserQuery, [
            date,
            date,
            date,
          ]);
          this.logger.log(`查询到 ${dietUsers.length} 个只有饮食记录的用户`);

          // 处理饮食用户数据
          const processedDietUsers = dietUsers.map((user) => ({
            date,
            customerId: user.customer_id,
            name: user.name,
            phone: user.phone,
            gender: user.gender,
            age: user.age,
            lastCheckinTime: null,
            exerciseTimes: [],
            dietTimes: user.diet_times ? user.diet_times.split(',') : [],
            hasExercise: false,
            hasDiet: true,
          }));

          // 将当天的饮食用户添加到结果中
          dailyCheckinUsers.push(...processedDietUsers);
          continue; // 跳过后面的处理
        }

        // 查询当日打卡用户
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
            GROUP_CONCAT(DISTINCT CASE WHEN ct.ID IN (1, 2, 8, 18) THEN cr.Completion_Time ELSE NULL END ORDER BY cr.Completion_Time DESC SEPARATOR ',') as exercise_times,
            GROUP_CONCAT(DISTINCT CASE WHEN ct.ID = 4 THEN cr.Completion_Time ELSE NULL END ORDER BY cr.Completion_Time DESC SEPARATOR ',') as diet_times,
            MAX(CASE WHEN ct.ID IN (1, 2, 8, 18) THEN 'true' ELSE 'false' END) as has_exercise,
            MAX(CASE WHEN ct.ID = 4 THEN 'true' ELSE 'false' END) as has_diet,
            MAX(cr.Completion_Time) as last_checkin_time
          FROM Checkin_Record cr
          JOIN Customer c ON cr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
          WHERE cr.Completion_Time BETWEEN ? AND ?
          ${typeCondition}
          GROUP BY c.ID, c.name, cp.Phone, gender, age
          ORDER BY c.name
        `;

        this.logger.log(`执行用户查询: ${userQuery}`);
        const users = await this.dataSource.query(userQuery, [startOfDay, endOfDay]);
        this.logger.log(`查询到 ${users.length} 个用户`);

        // 获取Diet_Record表的饮食记录时间
        const dietTimesQuery = `
          SELECT 
            cp.Phone as phone,
            GROUP_CONCAT(DISTINCT dr.record_time ORDER BY dr.record_time DESC SEPARATOR ',') as diet_record_times
          FROM Diet_Record dr
          JOIN Customer c ON dr.Customer_ID = c.ID
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE DATE(dr.record_time) = ?
          GROUP BY cp.Phone
        `;

        this.logger.log(`执行饮食记录时间查询: ${dietTimesQuery}`);
        const dietTimes = await this.dataSource.query(dietTimesQuery, [date]);
        this.logger.log(`查询到 ${dietTimes.length} 条饮食记录时间`);

        // 创建一个电话号码到饮食时间的映射
        const phoneToFoodTimes = {};
        if (dietTimes && dietTimes.length > 0) {
          dietTimes.forEach((item) => {
            phoneToFoodTimes[item.phone] = item.diet_record_times;
          });
        }

        // 处理用户数据
        const processedUsers = users.map((user) => {
          // 获取Diet_Record表中的饮食记录时间
          const dietRecordTimes = phoneToFoodTimes[user.phone] || '';

          // 合并Checkin_Record表和Diet_Record表中的饮食时间
          let allDietTimes = [];
          if (user.diet_times) {
            allDietTimes = [...user.diet_times.split(',')];
          }
          if (dietRecordTimes) {
            allDietTimes = [...allDietTimes, ...dietRecordTimes.split(',')];
          }
          // 去重并排序
          allDietTimes = [...new Set(allDietTimes)].sort(
            (a, b) => new Date(b).getTime() - new Date(a).getTime(),
          );

          return {
            date,
            customerId: user.customer_id,
            name: user.name,
            phone: user.phone,
            gender: user.gender,
            age: user.age,
            lastCheckinTime: user.last_checkin_time,
            exerciseTimes: user.exercise_times
              ? user.exercise_times.split(',')
              : [],
            dietTimes: allDietTimes,
            hasExercise: user.has_exercise === 'true',
            hasDiet:
              user.has_diet === 'true' ||
              (dietRecordTimes && dietRecordTimes.length > 0),
          };
        });

        // 将当天的用户添加到结果中
        dailyCheckinUsers.push(...processedUsers);
      }

      // 按日期降序排序dailyCheckinUsers数组
      dailyCheckinUsers.sort((a, b) => {
        // 首先按日期降序排序
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      });

      this.logger.log(`统计结果: ${JSON.stringify(dailyCheckinStats)}`);
      this.logger.log(`用户列表: 共 ${dailyCheckinUsers.length} 个用户`);

      // 按日期降序排序dailyCheckinStats数组
      dailyCheckinStats.sort((a, b) => {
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
}