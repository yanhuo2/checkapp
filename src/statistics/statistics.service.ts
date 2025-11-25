import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Advice } from '../advice/entities/advice.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { FollowupTaskDict } from '../followup-task-dict/entities/followup-task-dict.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';
import { FollowupRecord } from '../followup-record/entities/followup-record.entity';
import { TelRecord } from '../tel-record/entities/tel-record.entity';
import { 
  TelRecordQueryDto, 
  TelRecordListResponseDto, 
  TelRecordResponseDto,
  TaskStatusOptionDto,
  SeatUserOptionDto,
  TaskTypeOptionDto
} from './dto/tel-record-query.dto';
import { 
  FollowupStatisticsQueryDto, 
  FollowupStatistic,
  FollowupStatisticsSummary,
  FollowupStatisticsResult
} from './dto/followup-statistics-query.dto';
import {
  FollowupRecordsQueryDto,
  FollowupRecordsListResponseDto
} from './dto/followup-records-query.dto';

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
        INNER JOIN Advice a ON c.ID = a.Customer_ID
        WHERE a.Advice_User_ID IS NOT NULL
      `;

      if (managementType && managementType !== 'all') {
        query += ' AND a.Advice_Module_ID = ?';
      }

      this.logger.log(`最终SQL查询: ${query}, 参数: ${params}`);

      const result = await this.dataSource.query(query, params);
      this.logger.log(`查询结果: ${JSON.stringify(result)}`);

      // 获取查询结果
      let totalUsers =
        result && result.length > 0 ? parseInt(result[0].total, 10) : 0;

      this.logger.log(`总参与管理数计算结果: ${totalUsers}`);
      return totalUsers;
    } catch (error) {
      this.logger.error(`获取总参与管理数失败: ${error.message}`, error.stack);
      return 0;
    }
  }

  /**
   * 获取随访情况统计（应访数、实访数、接通数、访问率、接通率、准时率）
   * 统计口径：
   * - 应访数：期间截止时间(endDateTime)落在所选区间内的随访任务数
   * - 实访数：期间内有任意随访记录(First Record)的任务数
   * - 接通数：期间内任意随访记录中存在 contact_result = '已接通' 的任务数
   * - 准时率：首次随访时间 <= 任务 endDateTime 的任务占比（分母为实访数）
   * - 访问率：实访数 / 应访数
   * - 接通率：接通数 / 实访数
   */
  async getFollowupOverview(
    startMonth?: string,
    endMonth?: string,
    dictIds?: string,
    staffIds?: string,
  ): Promise<
    Array<{
      dictId: number | 'total';
      taskName: string;
      shouldCount: number;
      visitedCount: number;
      connectedCount: number;
      visitRate: string;
      connectRate: string;
      ontimeRate: string;
    }>
  > {
    this.logger.log(
      `获取随访情况统计: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`,
    );

    try {
      // 1) 计算时间区间
      let periodStart: string;
      let periodEnd: string;
      
      if (startMonth && /^\d{4}-\d{2}$/.test(startMonth)) {
        const [y, m] = startMonth.split('-').map((v) => parseInt(v, 10));
        const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份开始
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      }
      
      if (endMonth && /^\d{4}-\d{2}$/.test(endMonth)) {
        const [y, m] = endMonth.split('-').map((v) => parseInt(v, 10));
        const end = new Date(y, m, 0, 23, 59, 59, 999); // 该月最后一天
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份结束
        const now = new Date();
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      }

      this.logger.log(`统计区间: ${periodStart} ~ ${periodEnd}`);

      // 2) 获取任务类型字典
      const dictParams: any[] = [];
      let dictSql = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          dictSql += ` AND id IN (${dictIdArray.map(() => '?').join(',')})`;
          dictParams.push(...dictIdArray);
        }
      }
      dictSql += ` ORDER BY sort_order, id`;

      const dictRows: Array<{ id: number; name: string }> = await this.dataSource.query(
        dictSql,
        dictParams,
      );

      // 3) 计算应访数（以 endDateTime 落于区间作为应访口径）
      const baseParams: any[] = [periodStart, periodEnd];
      let shouldSql = `
        SELECT t.dict_id, COUNT(*) AS should_count
        FROM Followup_Task t
        WHERE t.endDateTime BETWEEN ? AND ?
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          shouldSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          baseParams.push(...dictIdArray);
        }
      }
      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter(id => id.trim());
        if (staffIdArray.length > 0) {
          shouldSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          baseParams.push(...staffIdArray);
        }
      }
      shouldSql += ` GROUP BY t.dict_id`;

      const shouldRows: Array<{ dict_id: number; should_count: string | number }> =
        await this.dataSource.query(shouldSql, baseParams);

      // 4) 计算实访/接通/准时（基于期间内的记录，且任务截止落于期间）
      const visitParams: any[] = [periodStart, periodEnd, periodStart, periodEnd, periodStart, periodEnd];
      let visitSql = `
        SELECT
          t.dict_id,
          SUM(CASE WHEN fr_first.first_time IS NOT NULL THEN 1 ELSE 0 END) AS visited_count,
          SUM(CASE WHEN fr_connected.has_connected = 1 THEN 1 ELSE 0 END) AS connected_count,
          SUM(CASE WHEN fr_first.first_time IS NOT NULL AND fr_first.first_time <= t.endDateTime THEN 1 ELSE 0 END) AS ontime_count
        FROM Followup_Task t
        LEFT JOIN (
          SELECT fr.task_id, MIN(fr.create_time) AS first_time
          FROM Followup_Record fr
          WHERE fr.create_time BETWEEN ? AND ?
          GROUP BY fr.task_id
        ) fr_first ON fr_first.task_id = t.id
        LEFT JOIN (
          SELECT fr.task_id,
                 CASE WHEN SUM(CASE WHEN fr.contact_result = '已接通' THEN 1 ELSE 0 END) > 0 THEN 1 ELSE 0 END AS has_connected
          FROM Followup_Record fr
          WHERE fr.create_time BETWEEN ? AND ?
          GROUP BY fr.task_id
        ) fr_connected ON fr_connected.task_id = t.id
        WHERE t.endDateTime BETWEEN ? AND ?
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          visitSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          visitParams.push(...dictIdArray);
        }
      }
      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter(id => id.trim());
        if (staffIdArray.length > 0) {
          visitSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          visitParams.push(...staffIdArray);
        }
      }
      visitSql += ` GROUP BY t.dict_id`;

      const visitRows: Array<{
        dict_id: number;
        visited_count: string | number;
        connected_count: string | number;
        ontime_count: string | number;
      }> = await this.dataSource.query(visitSql, visitParams);

      // 5) 组装成 dictId -> stats 的映射
      const dictIdToName = new Map<number, string>();
      dictRows.forEach((d) => dictIdToName.set(d.id, d.name));

      const shouldMap = new Map<number, number>();
      shouldRows.forEach((r) => shouldMap.set(r.dict_id, parseInt(String(r.should_count), 10)));

      const visitedMap = new Map<number, number>();
      const connectedMap = new Map<number, number>();
      const ontimeMap = new Map<number, number>();
      visitRows.forEach((r) => {
        visitedMap.set(r.dict_id, parseInt(String(r.visited_count), 10));
        connectedMap.set(r.dict_id, parseInt(String(r.connected_count), 10));
        ontimeMap.set(r.dict_id, parseInt(String(r.ontime_count), 10));
      });

      // 6) 生成结果行
      const rows: Array<{
        dictId: number | 'total';
        taskName: string;
        shouldCount: number;
        visitedCount: number;
        connectedCount: number;
        visitRate: string;
        connectRate: string;
        ontimeRate: string;
      }> = [];

      let totalShould = 0;
      let totalVisited = 0;
      let totalConnected = 0;
      let totalOntime = 0;

      dictRows.forEach((d) => {
        const s = shouldMap.get(d.id) || 0;
        const v = visitedMap.get(d.id) || 0;
        const c = connectedMap.get(d.id) || 0;
        const o = ontimeMap.get(d.id) || 0;

        totalShould += s;
        totalVisited += v;
        totalConnected += c;
        totalOntime += o;

        const visitRate = s > 0 ? ((v / s) * 100).toFixed(2) + '%' : '0.00%';
        const connectRate = v > 0 ? ((c / v) * 100).toFixed(2) + '%' : '0.00%';
        const ontimeRate = v > 0 ? ((o / v) * 100).toFixed(2) + '%' : '0.00%';

        rows.push({
          dictId: d.id,
          taskName: d.name,
          shouldCount: s,
          visitedCount: v,
          connectedCount: c,
          visitRate,
          connectRate,
          ontimeRate,
        });
      });

      // 总数行
      const totalVisitRate = totalShould > 0 ? ((totalVisited / totalShould) * 100).toFixed(2) + '%' : '0.00%';
      const totalConnectRate = totalVisited > 0 ? ((totalConnected / totalVisited) * 100).toFixed(2) + '%' : '0.00%';
      const totalOntimeRate = totalVisited > 0 ? ((totalOntime / totalVisited) * 100).toFixed(2) + '%' : '0.00%';

      rows.unshift({
        dictId: 'total',
        taskName: '总数',
        shouldCount: totalShould,
        visitedCount: totalVisited,
        connectedCount: totalConnected,
        visitRate: totalVisitRate,
        connectRate: totalConnectRate,
        ontimeRate: totalOntimeRate,
      });

      return rows;
    } catch (error) {
      this.logger.error(`获取随访情况统计失败: ${error.message}`, error.stack);
      return [];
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

  // 获取日活人数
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

      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);

      const users = await this.dataSource.query(query, params);
      this.logger.log(`查询到 ${users.length} 个总参与管理用户详情`);

      return users;
    } catch (error) {
      this.logger.error(`获取总参与管理用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取活跃用户详情
  async getActiveUserDetails(
    managementType?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> {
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

      // 验证日期格式和有效性
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(startDateStr) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(endDateStr)
      ) {
        this.logger.error(
          `日期格式无效: startDate=${startDateStr}, endDate=${endDateStr}`,
        );
        return [];
      }

      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.error(
          `日期值无效: startDate=${startDateStr}, endDate=${endDateStr}`,
        );
        return [];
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

      // 如果没有用户，返回空数组
      if (users.length === 0) {
        this.logger.warn('未查询到任何用户数据，返回空数组');
        return [];
      }

      // 2. 计算每个用户在选定日期范围内的打卡天数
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
        endDateObj.toISOString().substr(0, 19).replace('T', ' '),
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

      // 3. 筛选活跃用户（打卡率 >= 70%）
      const activeUsers = users.filter((user) => {
        const checkinDays = phoneToCheckinDays[user.phone] || 0;
        const checkinRate = checkinDays / daysDiff;
        return checkinRate >= 0.7;
      });

      this.logger.log(`筛选出 ${activeUsers.length} 个活跃用户`);

      // 如果没有活跃用户，直接返回空数组
      if (activeUsers.length === 0) {
        this.logger.warn('未找到活跃用户');
        return [];
      }

      // 4. 获取活跃用户的完整信息
      const activeUserPhones = activeUsers.map(user => user.phone);
      
      // 创建打卡率字段到查找表，用于后续添加到结果中
      const phoneToCheckinRate = {};
      activeUsers.forEach((user) => {
        const checkinDays = phoneToCheckinDays[user.phone] || 0;
        const checkinRate = checkinDays / daysDiff;
        phoneToCheckinRate[user.phone] = checkinRate;
      });
      
      // 构建查询活跃用户完整信息的SQL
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

      detailQuery += ' GROUP BY c.ID, c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name';
      
      this.logger.log(`查询活跃用户详情: ${detailQuery}`);
      const activeUserDetails = await this.dataSource.query(detailQuery, detailParams);
      this.logger.log(`获取到 ${activeUserDetails.length} 条活跃用户详细信息`);

      // 为每个用户添加打卡率信息
      const enrichedUserDetails = activeUserDetails.map(user => {
        const checkinRate = phoneToCheckinRate[user.phone] || 0;
        return {
          ...user,
          checkin_rate: checkinRate,
          checkin_rate_percent: (checkinRate * 100).toFixed(2) + '%',
          checkin_days: phoneToCheckinDays[user.phone] || 0,
          total_days: daysDiff
        };
      });

      // 处理团检组织信息
      const processedUsers = this.processCheckGroupInfo(enrichedUserDetails);

      return processedUsers;
    } catch (error) {
      this.logger.error(`获取活跃用户详情失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // 获取日活用户详情
  async getDailyActiveUserDetails(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    this.logger.log(`获取日活用户详情: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`);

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

      this.logger.log(`获取日期: ${previousDay} 的活跃用户详情`);

      // 修改查询，确保每个用户只返回一条记录，且不包含订单相关信息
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

      // 如果指定了管理类型，添加额外条件
      if (managementType && managementType !== 'all') {
        query += ' AND la.Advice_Module_ID = ?';
        params.push(managementType);
      }

      query += ' GROUP BY c.name, cp.Phone, gender, age, module_name, manager_name, doctor_name';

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

      // 修改查询，确保每个用户只返回一条记录，且不包含订单相关信息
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

      this.logger.debug(`SQL查询: ${query}, 参数: ${params}`);

      const users = await this.dataSource.query(query, params);
      this.logger.log(
        `查询到 ${users.length} 个性别为 ${gender} 的用户详情`,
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
      `获取用户打卡报表数据，参数：startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`,
    );

    try {
      // 日期格式验证和预处理
      if (startDate && endDate) {
        // 验证日期格式
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
        ) {
          this.logger.error(
            `日期格式无效: startDate=${startDate}, endDate=${endDate}`,
          );
          throw new Error('日期格式无效，请使用YYYY-MM-DD格式');
        }

        // 解析日期范围
        const startDateObj = new Date(startDate);
        const endDateObj = new Date(endDate);

        // 验证日期值的有效性
        if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
          this.logger.error(
            `日期值无效: startDate=${startDate}, endDate=${endDate}`,
          );
          throw new Error('日期值无效');
        }

        // 确保开始日期不晚于结束日期
        if (startDateObj > endDateObj) {
          this.logger.warn(`开始日期晚于结束日期，交换日期值`);
          const temp = startDate;
          startDate = endDate;
          endDate = temp;
        }
      } else {
        // 如果未提供开始日期，默认使用当前日期30天前的日期
        if (!startDate) {
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29); // 获取30天前的日期
          startDate = thirtyDaysAgo.toISOString().split('T')[0];
          this.logger.log(`未提供开始日期，使用默认值: ${startDate}`);
        }

        // 如果未提供结束日期，默认使用当前日期
        if (!endDate) {
          const now = new Date();
          endDate = now.toISOString().split('T')[0];
          this.logger.log(`未提供结束日期，使用默认值: ${endDate}`);
        }
      }

      // 记录最终使用的日期范围
      this.logger.log(`最终使用的日期范围: ${startDate} - ${endDate}`);
      
      // 解析日期对象用于后续处理
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);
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

      // 移除90天的限制，允许用户查询任意长度的日期范围
      // 仅保留日志记录，以便于监控特别长的查询
      if (daysDiff > 90) {
        this.logger.log(`用户查询了较长的日期范围: ${daysDiff}天，从${startDate}到${endDate}`);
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

      // 根据手机号筛选
      if (phone) {
        userQuery += ` AND cp.Phone = ?`;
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
      
      // 添加性能警告
      if (daysDiff > 180) {
        this.logger.warn(`警告：生成超过180天(${daysDiff}天)的日期范围，这可能会影响性能`);
      }
      
      // 确保日期范围准确无误，从startDate开始到endDate结束
      while (currentDate <= endDateObj) {
        const dateString = currentDate.toISOString().split('T')[0];
        dateRange.push(dateString);
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      this.logger.log(`日期范围数组生成完成，共${dateRange.length}天，从${dateRange[0]}到${dateRange[dateRange.length-1]}`);

      // 构建用户报表数据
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
          WITH all_activities AS (
            -- 运动打卡记录
            SELECT 
              cr.Customer_ID,
              cp.Phone,
              'exercise' as activity_type,
              cr.Completion_Time as activity_time
            FROM Checkin_Record cr
            JOIN Customer c ON cr.Customer_ID = c.ID
            JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE cr.Checkin_Type_ID != 4  -- 排除饮食类型，包含所有运动类型
            AND cr.Completion_Time BETWEEN ? AND ?
            
            UNION ALL
            
            -- 饮食打卡记录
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

        this.logger.log(`执行每日统计查询: ${query}`);

        const result = await this.dataSource.query(query, [
          startOfDay,
          endOfDay,
          startOfDay,
          endOfDay,
        ]);
        this.logger.log(`查询结果: ${JSON.stringify(result)}`);

        if (result && result.length > 0) {
          // 打卡记录存在
          dailyCheckinStats.push({
            date,
            totalUsers: parseInt(result[0].total_users || 0, 10),
            exerciseCount: parseInt(result[0].exercise_count || 0, 10),
            exerciseUsers: parseInt(result[0].exercise_users || 0, 10),
            dietCount: parseInt(result[0].diet_count || 0, 10),
            dietUsers: parseInt(result[0].diet_users || 0, 10),
          });
        } else {
          // 如果当天没有记录，添加零值统计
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
          typeCondition = ' AND ct.ID != 4'; // 排除饮食类型，包含所有运动类型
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
            GROUP_CONCAT(DISTINCT CASE WHEN ct.ID != 4 THEN cr.Completion_Time ELSE NULL END ORDER BY cr.Completion_Time DESC SEPARATOR ',') as exercise_times,
            GROUP_CONCAT(DISTINCT CASE WHEN ct.ID = 4 THEN cr.Completion_Time ELSE NULL END ORDER BY cr.Completion_Time DESC SEPARATOR ',') as diet_times,
            MAX(CASE WHEN ct.ID != 4 THEN 'true' ELSE 'false' END) as has_exercise,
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

  /**
   * 获取员工列表（用于下拉选择）
   */
  async getStaffList(): Promise<Array<{ id: number; name: string }>> {
    this.logger.log('获取员工列表');
    try {
      const query = `
        SELECT ID as id, Name as name
        FROM User
        WHERE Enable = 1
        ORDER BY Name
      `;
      const result = await this.dataSource.query(query);
      this.logger.log(`查询到 ${result.length} 个员工`);
      return result;
    } catch (error) {
      this.logger.error(`获取员工列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取随访任务类型列表（用于下拉选择）
   */
  async getFollowupTaskTypes(): Promise<Array<{ id: number; name: string; category: string }>> {
    this.logger.log('获取随访任务类型列表');
    try {
      const query = `
        SELECT id, name, category
        FROM Followup_Task_Dict
        WHERE is_active = 1
        ORDER BY sort_order, id
      `;
      const result = await this.dataSource.query(query);
      this.logger.log(`查询到 ${result.length} 个任务类型`);
      return result;
    } catch (error) {
      this.logger.error(`获取随访任务类型列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取随访分月统计数据（用于折线图）
   */
  async getFollowupMonthlyTrend(
    startMonth?: string,
    endMonth?: string,
    dictIds?: string,
    staffIds?: string,
  ): Promise<any> {
    this.logger.log(
      `获取随访分月统计数据: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`,
    );

    try {
      // 1) 计算时间区间
      let periodStart: string;
      let periodEnd: string;
      
      if (startMonth && /^\d{4}-\d{2}$/.test(startMonth)) {
        const [y, m] = startMonth.split('-').map((v) => parseInt(v, 10));
        const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份开始
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      }
      
      if (endMonth && /^\d{4}-\d{2}$/.test(endMonth)) {
        const [y, m] = endMonth.split('-').map((v) => parseInt(v, 10));
        const end = new Date(y, m, 0, 23, 59, 59, 999); // 该月最后一天
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份结束
        const now = new Date();
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      }

      // 2) 生成月份列表
      const months = [];
      const startDate = new Date(periodStart);
      const endDate = new Date(periodEnd);
      
      let currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      while (currentMonth <= endDate) {
        const monthStr = currentMonth.getFullYear() + '-' + String(currentMonth.getMonth() + 1).padStart(2, '0');
        months.push(monthStr);
        currentMonth.setMonth(currentMonth.getMonth() + 1);
      }

      // 3) 获取任务类型字典
      const dictParams: any[] = [];
      let dictSql = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          dictSql += ` AND id IN (${dictIdArray.map(() => '?').join(',')})`;
          dictParams.push(...dictIdArray);
        }
      }
      dictSql += ` ORDER BY sort_order, id`;

      const dictRows: Array<{ id: number; name: string }> = await this.dataSource.query(
        dictSql,
        dictParams,
      );

      // 4) 为每个月份和任务类型查询统计数据
      const result = {
        months: months,
        taskTypes: dictRows,
        data: []
      };

      for (const month of months) {
        const [y, m] = month.split('-').map((v) => parseInt(v, 10));
        const monthStart = new Date(y, m - 1, 1, 0, 0, 0, 0);
        const monthEnd = new Date(y, m, 0, 23, 59, 59, 999);
        const monthStartStr = monthStart.toISOString().slice(0, 19).replace('T', ' ');
        const monthEndStr = monthEnd.toISOString().slice(0, 19).replace('T', ' ');

        // 查询该月份的统计数据
        const baseParams: any[] = [monthStartStr, monthEndStr];
        let shouldSql = `
          SELECT t.dict_id, COUNT(*) AS should_count
          FROM Followup_Task t
          WHERE t.endDateTime BETWEEN ? AND ?
        `;
        if (dictIds) {
          const dictIdArray = dictIds.split(',').filter(id => id.trim());
          if (dictIdArray.length > 0) {
            shouldSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
            baseParams.push(...dictIdArray);
          }
        }
        if (staffIds) {
          const staffIdArray = staffIds.split(',').filter(id => id.trim());
          if (staffIdArray.length > 0) {
            shouldSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
            baseParams.push(...staffIdArray);
          }
        }
        shouldSql += ` GROUP BY t.dict_id`;

        const shouldRows = await this.dataSource.query(shouldSql, baseParams);

        // 查询实访/接通数据
        const visitParams: any[] = [monthStartStr, monthEndStr, monthStartStr, monthEndStr, monthStartStr, monthEndStr];
        let visitSql = `
          SELECT
            t.dict_id,
            SUM(CASE WHEN fr_first.first_time IS NOT NULL THEN 1 ELSE 0 END) AS visited_count,
            SUM(CASE WHEN fr_connected.has_connected = 1 THEN 1 ELSE 0 END) AS connected_count
          FROM Followup_Task t
          LEFT JOIN (
            SELECT fr.task_id, MIN(fr.create_time) AS first_time
            FROM Followup_Record fr
            WHERE fr.create_time BETWEEN ? AND ?
            GROUP BY fr.task_id
          ) fr_first ON fr_first.task_id = t.id
          LEFT JOIN (
            SELECT fr.task_id,
                   CASE WHEN SUM(CASE WHEN fr.contact_result = '已接通' THEN 1 ELSE 0 END) > 0 THEN 1 ELSE 0 END AS has_connected
            FROM Followup_Record fr
            WHERE fr.create_time BETWEEN ? AND ?
            GROUP BY fr.task_id
          ) fr_connected ON fr_connected.task_id = t.id
          WHERE t.endDateTime BETWEEN ? AND ?
        `;
        if (dictIds) {
          const dictIdArray = dictIds.split(',').filter(id => id.trim());
          if (dictIdArray.length > 0) {
            visitSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
            visitParams.push(...dictIdArray);
          }
        }
        if (staffIds) {
          const staffIdArray = staffIds.split(',').filter(id => id.trim());
          if (staffIdArray.length > 0) {
            visitSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
            visitParams.push(...staffIdArray);
          }
        }
        visitSql += ` GROUP BY t.dict_id`;

        const visitRows = await this.dataSource.query(visitSql, visitParams);

        // 组装该月数据
        const monthData = {
          month: month,
          stats: {}
        };

        dictRows.forEach(dict => {
          const shouldRow = shouldRows.find(r => r.dict_id === dict.id);
          const visitRow = visitRows.find(r => r.dict_id === dict.id);
          
          const shouldCount = shouldRow ? parseInt(String(shouldRow.should_count), 10) : 0;
          const visitedCount = visitRow ? parseInt(String(visitRow.visited_count), 10) : 0;
          const connectedCount = visitRow ? parseInt(String(visitRow.connected_count), 10) : 0;
          
          const visitRate = shouldCount > 0 ? ((visitedCount / shouldCount) * 100).toFixed(2) : '0.00';
          const connectRate = visitedCount > 0 ? ((connectedCount / visitedCount) * 100).toFixed(2) : '0.00';

          monthData.stats[dict.id] = {
            shouldCount,
            visitedCount,
            connectedCount,
            visitRate: parseFloat(visitRate),
            connectRate: parseFloat(connectRate)
          };
        });

        result.data.push(monthData);
      }

      return result;
    } catch (error) {
      this.logger.error(`获取随访分月统计数据失败: ${error.message}`, error.stack);
      return { months: [], taskTypes: [], data: [] };
    }
  }

  /**
   * 获取随访工作情况汇总数据
   * 统计口径：
   * - 总应访人数：期间内应访任务总数
   * - 按执行人员分组统计各项指标
   * - 拨打电话数：期间内随访记录总数
   * - 未接听数：contact_result != '已接通' 的记录数
   * - 人均有效电话量：按每月22个工作日计算平均值
   */
  async getFollowupWorkSummary(
    startMonth?: string,
    endMonth?: string,
    dictIds?: string,
    staffIds?: string,
  ): Promise<any> {
    this.logger.log(
      `获取随访工作情况汇总数据: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`,
    );

    try {
      // 1) 计算时间区间
      let periodStart: string;
      let periodEnd: string;
      
      if (startMonth && /^\d{4}-\d{2}$/.test(startMonth)) {
        const [y, m] = startMonth.split('-').map((v) => parseInt(v, 10));
        const start = new Date(y, m - 1, 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份开始
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        periodStart = start.toISOString().slice(0, 19).replace('T', ' ');
      }
      
      if (endMonth && /^\d{4}-\d{2}$/.test(endMonth)) {
        const [y, m] = endMonth.split('-').map((v) => parseInt(v, 10));
        const end = new Date(y, m, 0, 23, 59, 59, 999); // 该月最后一天
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        // 默认使用当前月份结束
        const now = new Date();
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        periodEnd = end.toISOString().slice(0, 19).replace('T', ' ');
      }

      this.logger.log(`汇总统计区间: ${periodStart} ~ ${periodEnd}`);

      // 计算工作天数（按每月22天计算）
      const startDate = new Date(periodStart);
      const endDate = new Date(periodEnd);
      const monthsDiff = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                         (endDate.getMonth() - startDate.getMonth()) + 1;
      const workingDays = monthsDiff * 22;

      // 2) 获取任务类型字典
      const dictParams: any[] = [];
      let dictSql = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          dictSql += ` AND id IN (${dictIdArray.map(() => '?').join(',')})`;
          dictParams.push(...dictIdArray);
        }
      }
      dictSql += ` ORDER BY sort_order, id`;

      const dictRows: Array<{ id: number; name: string }> = await this.dataSource.query(
        dictSql,
        dictParams,
      );

      // 3) 获取员工列表 - 只查询健管师(PositionID=3)和健康管家(PositionID=4)
      const staffParams: any[] = [];
      let staffSql = `
        SELECT U.ID as id, U.Name as name
        FROM User U
        LEFT JOIN Staff_Position SP ON U.PositionID = SP.ID
        WHERE U.Enable = 1
        AND (
          (U.PositionID = 3 AND SP.Name = '健管师')
          OR (U.PositionID = 4 AND SP.Name = '健康管家')
        )
      `;
      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter(id => id.trim());
        if (staffIdArray.length > 0) {
          staffSql += ` AND U.ID IN (${staffIdArray.map(() => '?').join(',')})`;
          staffParams.push(...staffIdArray);
        }
      }
      staffSql += ` ORDER BY U.Name`;

      const staffRows: Array<{ id: number; name: string }> = await this.dataSource.query(
        staffSql,
        staffParams,
      );

      // 4) 统计总应访人数（期间内endDateTime落入区间的任务数）
      const baseParams: any[] = [periodStart, periodEnd];
      let totalShouldSql = `
        SELECT COUNT(*) AS total_should
        FROM Followup_Task t
        WHERE t.endDateTime BETWEEN ? AND ?
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          totalShouldSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          baseParams.push(...dictIdArray);
        }
      }
      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter(id => id.trim());
        if (staffIdArray.length > 0) {
          totalShouldSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          baseParams.push(...staffIdArray);
        }
      }

      const totalShouldResult = await this.dataSource.query(totalShouldSql, baseParams);
      const totalShould = parseInt(String(totalShouldResult[0]?.total_should || 0), 10);

      // 5) 按执行人员和任务类型统计各项指标
      const summaryData = [];

      // 先添加总计行
      const totalParams: any[] = [periodStart, periodEnd, periodStart, periodEnd];
      let totalStatsSql = `
        SELECT 
          COUNT(DISTINCT fr.id) as total_calls,
          SUM(CASE WHEN fr.contact_result != '已接通' THEN 1 ELSE 0 END) as unanswered_calls,
          COUNT(DISTINCT CASE WHEN fr.contact_result = '已接通' THEN fr.id END) as answered_calls
        FROM Followup_Record fr
        JOIN Followup_Task t ON fr.task_id = t.id
        WHERE fr.create_time BETWEEN ? AND ?
        AND t.endDateTime BETWEEN ? AND ?
      `;
      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter(id => id.trim());
        if (dictIdArray.length > 0) {
          totalStatsSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          totalParams.push(...dictIdArray);
        }
      }
      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter(id => id.trim());
        if (staffIdArray.length > 0) {
          totalStatsSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          totalParams.push(...staffIdArray);
        }
      }

      const totalStatsResult = await this.dataSource.query(totalStatsSql, totalParams);
      const totalStats = totalStatsResult[0] || {};

      const totalCalls = parseInt(String(totalStats.total_calls || 0), 10);
      const totalUnanswered = parseInt(String(totalStats.unanswered_calls || 0), 10);
      const totalAnswered = parseInt(String(totalStats.answered_calls || 0), 10);
      const avgEffectiveCalls = staffRows.length > 0 ? (totalAnswered / staffRows.length / workingDays).toFixed(2) : '0.00';

      // 按任务类型统计总计的任务数
      const totalTaskStats = {};
      for (const dict of dictRows) {
        const taskParams = [periodStart, periodEnd, dict.id];
        let taskSql = `
          SELECT COUNT(*) as task_count
          FROM Followup_Task t
          WHERE t.endDateTime BETWEEN ? AND ?
          AND t.dict_id = ?
        `;
        if (staffIds) {
          const staffIdArray = staffIds.split(',').filter(id => id.trim());
          if (staffIdArray.length > 0) {
            taskSql += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
            taskParams.push(...staffIdArray);
          }
        }
        
        const taskResult = await this.dataSource.query(taskSql, taskParams);
        totalTaskStats[dict.id] = parseInt(String(taskResult[0]?.task_count || 0), 10);
      }

      summaryData.push({
        staffId: 'total',
        staffName: `总计 (应访${totalShould}人)`,
        taskStats: totalTaskStats,
        totalCalls,
        unansweredCalls: totalUnanswered,
        avgEffectiveCalls: avgEffectiveCalls,
        isTotal: true
      });

      // 按执行人员统计
      for (const staff of staffRows) {
        const staffParams: any[] = [periodStart, periodEnd, periodStart, periodEnd, staff.id];
        let staffStatsSql = `
          SELECT 
            COUNT(DISTINCT fr.id) as total_calls,
            SUM(CASE WHEN fr.contact_result != '已接通' THEN 1 ELSE 0 END) as unanswered_calls,
            COUNT(DISTINCT CASE WHEN fr.contact_result = '已接通' THEN fr.id END) as answered_calls
          FROM Followup_Record fr
          JOIN Followup_Task t ON fr.task_id = t.id
          WHERE fr.create_time BETWEEN ? AND ?
          AND t.endDateTime BETWEEN ? AND ?
          AND t.staff_id = ?
        `;
        if (dictIds) {
          const dictIdArray = dictIds.split(',').filter(id => id.trim());
          if (dictIdArray.length > 0) {
            staffStatsSql += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
            staffParams.push(...dictIdArray);
          }
        }

        const staffStatsResult = await this.dataSource.query(staffStatsSql, staffParams);
        const staffStats = staffStatsResult[0] || {};

        const staffCalls = parseInt(String(staffStats.total_calls || 0), 10);
        const staffUnanswered = parseInt(String(staffStats.unanswered_calls || 0), 10);
        const staffAnswered = parseInt(String(staffStats.answered_calls || 0), 10);
        const staffAvgCalls = workingDays > 0 ? (staffAnswered / workingDays).toFixed(2) : '0.00';

        // 按任务类型统计该员工的任务数
        const staffTaskStats = {};
        for (const dict of dictRows) {
          const taskParams = [periodStart, periodEnd, staff.id, dict.id];
          const taskSql = `
            SELECT COUNT(*) as task_count
            FROM Followup_Task t
            WHERE t.endDateTime BETWEEN ? AND ?
            AND t.staff_id = ?
            AND t.dict_id = ?
          `;
          
          const taskResult = await this.dataSource.query(taskSql, taskParams);
          staffTaskStats[dict.id] = parseInt(String(taskResult[0]?.task_count || 0), 10);
        }

        summaryData.push({
          staffId: staff.id,
          staffName: staff.name,
          taskStats: staffTaskStats,
          totalCalls: staffCalls,
          unansweredCalls: staffUnanswered,
          avgEffectiveCalls: staffAvgCalls,
          isTotal: false
        });
      }

      return {
        periodStart,
        periodEnd,
        workingDays,
        taskTypes: dictRows,
        staffList: staffRows,
        summaryData
      };

    } catch (error) {
      this.logger.error(`获取随访工作情况汇总数据失败: ${error.message}`, error.stack);
      return {
        periodStart: '',
        periodEnd: '',
        workingDays: 0,
        taskTypes: [],
        staffList: [],
        summaryData: []
      };
    }
  }

  /**
   * 查询电话记录
   */
  async getTelRecords(queryDto: TelRecordQueryDto): Promise<TelRecordListResponseDto> {
    this.logger.log(`查询电话记录: ${JSON.stringify(queryDto)}`);
    
    try {
      // 构建子查询内的WHERE条件（Tel_Record表的直接筛选）
      const innerWhereConditions = [];
      const innerParams = [];
      
      // 日期范围筛选
      if (queryDto.startDate) {
        innerWhereConditions.push('ended_timestamp >= UNIX_TIMESTAMP(?)');
        innerParams.push(queryDto.startDate + ' 00:00:00');
      }
      
      if (queryDto.endDate) {
        innerWhereConditions.push('ended_timestamp <= UNIX_TIMESTAMP(?)');
        innerParams.push(queryDto.endDate + ' 23:59:59');
      }
      
      // 客户电话模糊匹配
      if (queryDto.customerPhone) {
        innerWhereConditions.push('(caller LIKE ? OR callee LIKE ?)');
        innerParams.push(`%${queryDto.customerPhone}%`, `%${queryDto.customerPhone}%`);
      }
      
      const innerWhereClause = innerWhereConditions.length > 0 ? 'AND ' + innerWhereConditions.join(' AND ') : '';
      
      // 构建外层WHERE条件（需要JOIN的筛选）
      const outerWhereConditions = [];
      const outerParams = [];
      
      // 任务状态筛选
      if (queryDto.taskStatus) {
        outerWhereConditions.push('ft.status = ?');
        outerParams.push(queryDto.taskStatus);
      }
      
      // 任务类型筛选
      if (queryDto.taskTypeId) {
        outerWhereConditions.push('ft.dict_id = ?');
        outerParams.push(queryDto.taskTypeId);
      }
      
      // 客户姓名模糊匹配
      if (queryDto.customerName) {
        outerWhereConditions.push('c.name LIKE ?');
        outerParams.push(`%${queryDto.customerName}%`);
      }
      
      // 座席筛选
      if (queryDto.seatUserId) {
        outerWhereConditions.push('u.ID = ?');
        outerParams.push(queryDto.seatUserId);
      }
      
      const outerWhereClause = outerWhereConditions.length > 0 ? 'AND ' + outerWhereConditions.join(' AND ') : '';
      
      // 判断是否需要在WHERE条件中筛选关联表字段
      const needFilterJoin = !!(queryDto.taskStatus || queryDto.taskTypeId || queryDto.customerName || queryDto.seatUserId);
      
      // 查询总数 - 始终关联表以获取完整信息
      let countQuery: string;
      let countParams: any[];
      
      if (needFilterJoin) {
        // 需要筛选关联表字段
        countQuery = `
          SELECT COUNT(DISTINCT tr.id) as total
          FROM (
            SELECT * FROM Tel_Record WHERE 1=1 ${innerWhereClause}
          ) tr
          LEFT JOIN Followup_Record fr ON tr.session_id = fr.session_id
          LEFT JOIN Followup_Task ft ON fr.task_id = ft.id
          LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
          LEFT JOIN Customer c ON ft.customer_id = c.ID
          LEFT JOIN User u ON ft.staff_id = u.ID
          WHERE 1=1 ${outerWhereClause}
        `;
        countParams = [...innerParams, ...outerParams];
      } else {
        // 不需要筛选关联表，直接计数更快
        countQuery = `
          SELECT COUNT(*) as total
          FROM Tel_Record
          WHERE 1=1 ${innerWhereClause}
        `;
        countParams = innerParams;
      }
      
      const totalResult = await this.dataSource.query(countQuery, countParams);
      const total = parseInt(totalResult[0]?.total || '0');
      
      // 查询数据
      const page = queryDto.page || 1;
      const pageSize = queryDto.pageSize || 20;
      const offset = (page - 1) * pageSize;
      
      // 始终关联相关表以获取完整信息
      // 优化：使用子查询预先清洗电话号码，避免在JOIN中使用复杂函数
      const dataQuery = `
        SELECT 
          tr.id as tel_record_id,
          tr.ended_timestamp as last_call_time,
          tr.duration as call_duration,
          tr.end_status,
          CASE 
            WHEN tr.end_status = 1 THEN '已接通'
            WHEN tr.end_status = 2 THEN '未接听'
            WHEN tr.end_status = 3 THEN '占线'
            ELSE '呼叫失败'
          END as last_call_result,
          tr.caller,
          tr.callee,
          tr.record_url,
          -- 座席姓名：优先从session_id关联的任务，否则从备用任务，最后从JSON提取
          COALESCE(u.Name, u2.Name, JSON_UNQUOTE(JSON_EXTRACT(tr.seat_user, '$.Name'))) as seat_user_name,
          -- 客户姓名：优先从session_id关联的任务，否则通过电话号码查找
          COALESCE(c.name, c2.name, c3.name) as customer_name,
          -- 任务状态：优先session_id关联的任务，否则使用客户最新任务
          COALESCE(ft.status, ft2.status) as task_status,
          -- 任务类型：同样使用备用方案
          COALESCE(ftd.name, ftd2.name) as task_type,
          -- 任务开始时间：优先session_id关联的任务
          COALESCE(ft.startDateTime, ft2.startDateTime) as task_start_time,
          REPLACE(REPLACE(
            CASE 
              WHEN tr.callee IS NOT NULL THEN tr.callee
              WHEN tr.caller IS NOT NULL THEN tr.caller
              ELSE ''
            END, '0086', ''), '+86', '') as customer_phone
        FROM (
          SELECT *,
            REPLACE(REPLACE(callee, '0086', ''), '+86', '') as clean_callee,
            REPLACE(REPLACE(caller, '0086', ''), '+86', '') as clean_caller
          FROM Tel_Record
          WHERE 1=1 ${innerWhereClause}
        ) tr
        -- 优先使用 session_id 关联随访记录
        LEFT JOIN Followup_Record fr ON tr.session_id = fr.session_id 
        LEFT JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
        LEFT JOIN Customer c ON ft.customer_id = c.ID
        LEFT JOIN User u ON ft.staff_id = u.ID
        -- 备用方案：如果session_id找不到，通过客户ID和最近时间匹配（取create_time最新的任务）
        LEFT JOIN Customer_Phone cp_fallback ON fr.id IS NULL AND (
          cp_fallback.Phone = tr.clean_callee OR cp_fallback.Phone = tr.clean_caller
        )
        LEFT JOIN Followup_Task ft2 ON cp_fallback.Customer_ID IS NOT NULL 
          AND ft2.customer_id = cp_fallback.Customer_ID
          AND ft2.id = (
            SELECT ft_inner.id 
            FROM Followup_Task ft_inner 
            WHERE ft_inner.customer_id = cp_fallback.Customer_ID 
            ORDER BY ft_inner.create_time DESC 
            LIMIT 1
          )
        LEFT JOIN Followup_Task_Dict ftd2 ON ft2.dict_id = ftd2.id
        LEFT JOIN User u2 ON ft2.staff_id = u2.ID
        -- 兜底方案1：通过callee关联客户
        LEFT JOIN Customer_Phone cp1 ON cp1.Phone = tr.clean_callee
        LEFT JOIN Customer c2 ON cp1.Customer_ID = c2.ID
        -- 兜底方案2：如果c2仍为空，尝试通过caller关联
        LEFT JOIN Customer_Phone cp2 ON c2.ID IS NULL AND cp2.Phone = tr.clean_caller
        LEFT JOIN Customer c3 ON cp2.Customer_ID = c3.ID
        WHERE 1=1 ${outerWhereClause}
        ORDER BY tr.ended_timestamp DESC
        LIMIT ? OFFSET ?
      `;
      
      const dataParams = [...innerParams, ...outerParams, pageSize, offset];
      const dataResult = await this.dataSource.query(dataQuery, dataParams);
      
      // 转换数据格式
      const data: TelRecordResponseDto[] = dataResult.map(row => ({
        id: row.tel_record_id.toString(),
        seatUserName: row.seat_user_name || '',
        customerName: row.customer_name || '',
        customerPhone: row.customer_phone || '',
        taskStatus: row.task_status || '',
        taskType: row.task_type || '',
        taskStartTime: row.task_start_time || '',
        lastCallTime: row.last_call_time || '',
        lastCallResult: row.last_call_result || '',
        callDuration: parseInt(row.call_duration || '0'),
        recordUrl: row.record_url || ''
      }));
      
      this.logger.log(`查询到 ${data.length} 条电话记录，总数: ${total}`);
      
      return {
        data,
        total,
        page,
        pageSize
      };
      
    } catch (error) {
      this.logger.error(`查询电话记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取任务状态选项
   */
  async getTaskStatuses(): Promise<TaskStatusOptionDto[]> {
    this.logger.log('获取任务状态选项');
    
    try {
      const query = `
        SELECT DISTINCT status as value, status as label
        FROM Followup_Task
        WHERE status IS NOT NULL AND status != ''
        ORDER BY status
      `;
      
      const result = await this.dataSource.query(query);
      
      // 状态映射
      const statusMap = {
        'pending': '待处理',
        'in_progress': '进行中', 
        'completed': '已完成',
        'cancelled': '已取消'
      };
      
      const statuses: TaskStatusOptionDto[] = result.map(row => ({
        value: row.value,
        label: statusMap[row.value] || row.value
      }));
      
      this.logger.log(`获取到 ${statuses.length} 个任务状态选项`);
      return statuses;
      
    } catch (error) {
      this.logger.error(`获取任务状态选项失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取座席用户列表
   */
  async getSeatUsers(): Promise<SeatUserOptionDto[]> {
    this.logger.log('获取座席用户列表');
    
    try {
      const query = `
        SELECT DISTINCT u.ID as id, u.Name as name, u.TCCC_USER_ID as tccc_user_id
        FROM User u
        WHERE u.TCCC_USER_ID IS NOT NULL AND u.TCCC_USER_ID != ''
        ORDER BY u.Name
      `;
      
      const result = await this.dataSource.query(query);
      
      const users: SeatUserOptionDto[] = result.map(row => ({
        id: parseInt(row.id),
        name: row.name || '',
        tcccUserId: row.tccc_user_id || ''
      }));
      
      this.logger.log(`获取到 ${users.length} 个座席用户`);
      return users;
      
    } catch (error) {
      this.logger.error(`获取座席用户列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取任务类型选项
   */
  async getTaskTypes(): Promise<TaskTypeOptionDto[]> {
    this.logger.log('获取任务类型选项');
    
    try {
      const query = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
        ORDER BY sort_order, id
      `;
      
      const result = await this.dataSource.query(query);
      
      const taskTypes: TaskTypeOptionDto[] = result.map(row => ({
        id: parseInt(row.id),
        name: row.name || ''
      }));
      
      this.logger.log(`获取到 ${taskTypes.length} 个任务类型`);
      return taskTypes;
      
    } catch (error) {
      this.logger.error(`获取任务类型选项失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取随访统计数据
   */
  async getFollowupStatistics(query: FollowupStatisticsQueryDto): Promise<FollowupStatisticsResult> {
    const { startDate, endDate, dictIds } = query;
    
    this.logger.log(`获取随访统计数据: startDate=${startDate}, endDate=${endDate}, dictIds=${dictIds?.join(',') || 'all'}`);
    
    try {
      // 先获取所有活跃的任务类型
      const allTaskTypesQueryBuilder = this.dataSource
        .getRepository(FollowupTaskDict)
        .createQueryBuilder('ftd')
        .select([
          'ftd.id as ftd_id',
          'ftd.name as ftd_name', 
          'ftd.sort_order as ftd_sort_order'
        ])
        .where('ftd.is_active = :isActive', { isActive: 1 });
      
      if (dictIds && dictIds.length > 0) {
        allTaskTypesQueryBuilder.andWhere('ftd.id IN (:...dictIds)', { dictIds });
      }
      
      allTaskTypesQueryBuilder.orderBy('ftd.sort_order', 'ASC').addOrderBy('ftd.name', 'ASC');
      
      const allTaskTypes = await allTaskTypesQueryBuilder.getRawMany();
      
      // 然后获取有数据的任务类型统计
      const statisticsQueryBuilder = this.dataSource
        .getRepository(FollowupTask)
        .createQueryBuilder('ft')
        .leftJoin(FollowupTaskDict, 'ftd', 'ft.dict_id = ftd.id')
        .leftJoin(FollowupRecord, 'fr', 'ft.id = fr.taskId')
        .leftJoin(TelRecord, 'tr', 'fr.recordingId = tr.id')
        .select([
          'ftd.id as dict_id',
          'ftd.name as task_type',
          'ftd.sort_order as sort_order',
          'COUNT(DISTINCT ft.id) as total_tasks',
          'SUM(CASE WHEN ft.status = \'completed\' THEN 1 ELSE 0 END) as completed_tasks',
          'CASE WHEN COUNT(DISTINCT ft.id) > 0 THEN ROUND(SUM(CASE WHEN ft.status = \'completed\' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT ft.id), 2) ELSE 0 END as completion_rate',
          'COUNT(DISTINCT CASE WHEN tr.id IS NOT NULL THEN tr.id END) as total_calls',
          'SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) as successful_calls',
          'CASE WHEN COUNT(DISTINCT CASE WHEN tr.id IS NOT NULL THEN tr.id END) > 0 THEN ROUND(SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT CASE WHEN tr.id IS NOT NULL THEN tr.id END), 2) ELSE 0 END as success_rate'
        ])
        .where('ftd.is_active = :isActive', { isActive: 1 })
        .andWhere('ft.startDateTime >= :startDate', { startDate: startDate + ' 00:00:00' })
        .andWhere('ft.startDateTime <= :endDate', { endDate: endDate + ' 23:59:59' });
      
      if (dictIds && dictIds.length > 0) {
        statisticsQueryBuilder.andWhere('ft.dict_id IN (:...dictIds)', { dictIds });
      }
      
      statisticsQueryBuilder
        .groupBy('ft.dict_id')
        .addGroupBy('ftd.name')
        .addGroupBy('ftd.sort_order')
        .orderBy('ftd.sort_order', 'ASC')
        .addOrderBy('ftd.name', 'ASC');
      
      this.logger.log(`执行TypeORM查询: ${statisticsQueryBuilder.getQuery()}`);
      this.logger.log(`查询参数: ${JSON.stringify(statisticsQueryBuilder.getParameters())}`);
      
      const rawResults = await statisticsQueryBuilder.getRawMany();
      
      this.logger.log(`查询结果数量: ${rawResults.length}, 总任务类型数量: ${allTaskTypes.length}`);
      
      // 创建有数据的统计结果映射
      const statisticsMap = new Map<number, FollowupStatistic>();
      rawResults.forEach(row => {
        statisticsMap.set(parseInt(row.dict_id), {
          dictId: parseInt(row.dict_id),
          taskType: row.task_type || '',
          sortOrder: parseInt(row.sort_order) || 0,
          totalTasks: parseInt(row.total_tasks) || 0,
          completedTasks: parseInt(row.completed_tasks) || 0,
          completionRate: parseFloat(row.completion_rate) || 0,
          totalCalls: parseInt(row.total_calls) || 0,
          successfulCalls: parseInt(row.successful_calls) || 0,
          successRate: parseFloat(row.success_rate) || 0,
        });
      });
      
      // 合并所有任务类型，没有数据的显示为0
      const statistics: FollowupStatistic[] = allTaskTypes.map(taskType => {
        const existingStat = statisticsMap.get(parseInt(taskType.ftd_id));
        return existingStat || {
          dictId: parseInt(taskType.ftd_id),
          taskType: taskType.ftd_name || '',
          sortOrder: parseInt(taskType.ftd_sort_order) || 0,
          totalTasks: 0,
          completedTasks: 0,
          completionRate: 0,
          totalCalls: 0,
          successfulCalls: 0,
          successRate: 0,
        };
      });
      
      // 计算汇总数据
      const summary = this.calculateSummary(statistics);
      
      const result = {
        dateRange: { startDate, endDate },
        statistics,
        summary,
      };
      
      this.logger.log(`返回统计结果: 共${statistics.length}个任务类型, 总任务数${summary.totalTasks}`);
      return result;
      
    } catch (error) {
      this.logger.error(`获取随访统计数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 计算汇总统计数据
   */
  private calculateSummary(statistics: FollowupStatistic[]): FollowupStatisticsSummary {
    const totalTasks = statistics.reduce((sum, stat) => sum + stat.totalTasks, 0);
    const totalCompletedTasks = statistics.reduce((sum, stat) => sum + stat.completedTasks, 0);
    const totalCalls = statistics.reduce((sum, stat) => sum + stat.totalCalls, 0);
    const totalSuccessfulCalls = statistics.reduce((sum, stat) => sum + stat.successfulCalls, 0);
    
    return {
      totalTasks,
      totalCompletedTasks,
      totalCompletionRate: totalTasks > 0 ? Math.round((totalCompletedTasks / totalTasks) * 100 * 100) / 100 : 0,
      totalCalls,
      totalSuccessfulCalls,
      totalSuccessRate: totalCalls > 0 ? Math.round((totalSuccessfulCalls / totalCalls) * 100 * 100) / 100 : 0,
    };
  }

  /**
   * 获取随访记录明细
   */
  async getFollowupRecordsDetail(queryDto: FollowupRecordsQueryDto): Promise<FollowupRecordsListResponseDto> {
    this.logger.log(`查询随访记录明细: ${JSON.stringify(queryDto)}`);
    
    try {
      // 构建查询条件
      const whereConditions = [];
      const params = [];
      
      // 时间范围筛选
      if (queryDto.startMonth) {
        whereConditions.push("DATE_FORMAT(fr.create_time, '%Y-%m') >= ?");
        params.push(queryDto.startMonth);
      }
      
      if (queryDto.endMonth) {
        whereConditions.push("DATE_FORMAT(fr.create_time, '%Y-%m') <= ?");
        params.push(queryDto.endMonth);
      }
      
      // 任务类型筛选
      if (queryDto.dictIds) {
        const dictIdArray = queryDto.dictIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (dictIdArray.length > 0) {
          whereConditions.push(`ft.dict_id IN (${dictIdArray.join(',')})`);
        }
      }
      
      // 执行人员筛选
      if (queryDto.staffIds) {
        const staffIdArray = queryDto.staffIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (staffIdArray.length > 0) {
          whereConditions.push(`fr.staff_id IN (${staffIdArray.join(',')})`);
        }
      }
      
      const whereClause = whereConditions.length > 0 ? 'AND ' + whereConditions.join(' AND ') : '';
      
      // 查询总数
      const countQuery = `
        SELECT COUNT(*) as total
        FROM Followup_Record fr
        LEFT JOIN Followup_Task ft ON fr.task_id = ft.id
        WHERE 1=1 ${whereClause}
      `;
      
      const totalResult = await this.dataSource.query(countQuery, params);
      const total = parseInt(totalResult[0]?.total || '0');
      
      // 查询分页数据
      const page = queryDto.page || 1;
      const pageSize = queryDto.pageSize || 20;
      const offset = (page - 1) * pageSize;
      
      const dataQuery = `
        SELECT 
          fr.id,
          ftd.name as task_type,
          c.name as customer_name,
          u.Name as staff_name,
          fr.contact_method,
          fr.contact_result,
          fr.call_duration,
          fr.customer_cooperation,
          fr.has_recording,
          fr.content,
          fr.create_time
        FROM Followup_Record fr
        LEFT JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
        LEFT JOIN Customer c ON fr.customer_id = c.ID
        LEFT JOIN User u ON fr.staff_id = u.ID
        WHERE 1=1 ${whereClause}
        ORDER BY fr.create_time DESC
        LIMIT ? OFFSET ?
      `;
      
      const dataParams = [...params, pageSize, offset];
      const dataResult = await this.dataSource.query(dataQuery, dataParams);
      
      this.logger.log(`查询到 ${dataResult.length} 条记录，总数: ${total}`);
      
      return {
        data: dataResult,
        total,
        page,
        pageSize
      };
      
    } catch (error) {
      this.logger.error(`查询随访记录明细失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}