import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 客服绩效数据接口
 */
export interface PerformanceData {
  staffId: number;
  staffName: string;
  workloadScore: number;
  efficiencyScore: number;
  qualityScore: number;
  totalScore: number;
  rank: number;
  taskCount: number;
  callCount: number;
  workDuration: number;
  completionRate: number;
  connectionRate: number;
  avgCallDuration: number;
  cooperationRate: number;
  reexamCount: number;
  reexamRate: number;
}

/**
 * 绩效对比查询参数接口
 */
export interface PerformanceQueryDto {
  startDate?: string;
  endDate?: string;
  staffIds?: string;
  dictIds?: string;
  timeRange?: string;
  comparisonType?: 'staff' | 'average' | 'target';
}

/**
 * 客服绩效对比服务
 * 负责统计和对比不同客服的绩效表现
 */
@Injectable()
export class PerformanceComparisonService {
  private readonly logger = new Logger(PerformanceComparisonService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取客服绩效对比数据
   */
  async getPerformanceComparison(
    query: PerformanceQueryDto,
  ): Promise<PerformanceData[]> {
    this.logger.log(
      `获取客服绩效对比数据: ${JSON.stringify(query)}`,
    );

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      this.logger.log(`统计时间范围: ${startDate} ~ ${endDate}`);

      const staffList = await this.getStaffList(query.staffIds);
      this.logger.log(`查询到 ${staffList.length} 个客服`);

      if (staffList.length === 0) {
        return [];
      }

      const results: PerformanceData[] = [];

      for (const staff of staffList) {
        const performanceData = await this.getStaffPerformanceData(
          staff.id,
          staff.name,
          startDate,
          endDate,
          query.dictIds,
        );
        results.push(performanceData);
      }

      // 计算排名（按综合得分降序）
      results.sort((a, b) => b.totalScore - a.totalScore);
      results.forEach((item, index) => {
        item.rank = index + 1;
      });

      return results;
    } catch (error) {
      this.logger.error(
        `获取客服绩效对比数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取平均值数据（用于对比）
   */
  async getAveragePerformance(query: PerformanceQueryDto): Promise<any> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);

      const params: any[] = [startDate, endDate];
      let queryStr = `
        SELECT 
          AVG(task_count) as avg_task_count,
          AVG(call_count) as avg_call_count,
          AVG(completion_rate) as avg_completion_rate,
          AVG(connection_rate) as avg_connection_rate,
          AVG(avg_call_duration) as avg_call_duration,
          AVG(cooperation_rate) as avg_cooperation_rate
        FROM (
          SELECT 
            t.staff_id,
            COUNT(DISTINCT t.id) as task_count,
            COUNT(DISTINCT tr.id) as call_count,
            CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
              SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
            ELSE 0 END as completion_rate,
            CASE WHEN COUNT(DISTINCT tr.id) > 0 THEN
              SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT tr.id)
            ELSE 0 END as connection_rate,
            CASE WHEN SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) > 0 THEN
              SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) / SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END)
            ELSE 0 END as avg_call_duration,
            CASE WHEN COUNT(DISTINCT fr.id) > 0 THEN
              SUM(CASE WHEN fr.customer_cooperation >= 4 THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT fr.id)
            ELSE 0 END as cooperation_rate
          FROM Followup_Task t
          LEFT JOIN Followup_Record fr ON t.id = fr.task_id
          LEFT JOIN Tel_Record tr ON fr.recording_id = tr.id
          WHERE t.staff_id IN (SELECT ID FROM User WHERE Enable = 1 AND PositionID = 3)
            AND DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          queryStr += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      queryStr += `
          GROUP BY t.staff_id
        ) as staff_stats
      `;

      const result = await this.dataSource.query(queryStr, params);
      return result[0] || {};
    } catch (error) {
      this.logger.error(
        `获取平均值数据失败: ${error.message}`,
        error.stack,
      );
      return {};
    }
  }

  /**
   * 获取Top10排行榜数据
   */
  async getTopPerformers(
    query: PerformanceQueryDto,
    metric: string = 'totalScore',
  ): Promise<any[]> {
    const allData = await this.getPerformanceComparison(query);
    
    // 根据不同指标排序
    switch (metric) {
      case 'taskCount':
        allData.sort((a, b) => b.taskCount - a.taskCount);
        break;
      case 'completionRate':
        allData.sort((a, b) => b.completionRate - a.completionRate);
        break;
      case 'connectionRate':
        allData.sort((a, b) => b.connectionRate - a.connectionRate);
        break;
      case 'qualityScore':
        allData.sort((a, b) => b.qualityScore - a.qualityScore);
        break;
      default:
        allData.sort((a, b) => b.totalScore - a.totalScore);
    }

    return allData.slice(0, 10);
  }

  /**
   * 获取单个客服的绩效数据
   */
  private async getStaffPerformanceData(
    staffId: number,
    staffName: string,
    startDate: string,
    endDate: string,
    dictIds?: string,
  ): Promise<PerformanceData> {
    try {
      // 1. 查询工作量指标
      const workloadParams: any[] = [staffId, startDate, endDate];
      let workloadQuery = `
        SELECT 
          COUNT(DISTINCT t.id) as task_count,
          COUNT(DISTINCT tr.id) as call_count,
          SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) as work_duration
        FROM Followup_Task t
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id
        LEFT JOIN Tel_Record tr ON fr.recording_id = tr.id
        WHERE t.staff_id = ?
        AND DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          workloadQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          workloadParams.push(...dictIdArray);
        }
      }

      const workloadResult = await this.dataSource.query(
        workloadQuery,
        workloadParams,
      );
      const taskCount = parseInt(workloadResult[0]?.task_count || '0', 10);
      const callCount = parseInt(workloadResult[0]?.call_count || '0', 10);
      const workDuration = parseInt(workloadResult[0]?.work_duration || '0', 10);

      // 2. 查询效率指标
      const efficiencyParams: any[] = [staffId, startDate, endDate];
      let efficiencyQuery = `
        SELECT 
          COUNT(DISTINCT t.id) as total_tasks,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
          COUNT(DISTINCT tr.id) as total_calls,
          SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) as connected_calls,
          CASE WHEN SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) > 0 THEN
            SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) / SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END)
          ELSE 0 END as avg_call_duration
        FROM Followup_Task t
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id
        LEFT JOIN Tel_Record tr ON fr.recording_id = tr.id
        WHERE t.staff_id = ?
        AND DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          efficiencyQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          efficiencyParams.push(...dictIdArray);
        }
      }

      const efficiencyResult = await this.dataSource.query(
        efficiencyQuery,
        efficiencyParams,
      );
      const totalTasks = parseInt(efficiencyResult[0]?.total_tasks || '0', 10);
      const completedTasks = parseInt(
        efficiencyResult[0]?.completed_tasks || '0',
        10,
      );
      const totalCalls = parseInt(efficiencyResult[0]?.total_calls || '0', 10);
      const connectedCalls = parseInt(
        efficiencyResult[0]?.connected_calls || '0',
        10,
      );
      const avgCallDuration = parseFloat(
        efficiencyResult[0]?.avg_call_duration || '0',
      );

      const completionRate =
        totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      const connectionRate =
        totalCalls > 0 ? (connectedCalls / totalCalls) * 100 : 0;

      // 3. 查询质量指标
      const qualityParams: any[] = [staffId, startDate, endDate];
      let qualityQuery = `
        SELECT 
          COUNT(DISTINCT fr.id) as total_records,
          SUM(CASE WHEN fr.customer_cooperation >= 4 THEN 1 ELSE 0 END) as cooperative_records
        FROM Followup_Record fr
        INNER JOIN Followup_Task t ON fr.task_id = t.id
        WHERE t.staff_id = ?
        AND DATE(fr.create_time) BETWEEN ? AND ?
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          qualityQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          qualityParams.push(...dictIdArray);
        }
      }

      const qualityResult = await this.dataSource.query(
        qualityQuery,
        qualityParams,
      );
      const totalRecords = parseInt(
        qualityResult[0]?.total_records || '0',
        10,
      );
      const cooperativeRecords = parseInt(
        qualityResult[0]?.cooperative_records || '0',
        10,
      );

      const cooperationRate =
        totalRecords > 0 ? (cooperativeRecords / totalRecords) * 100 : 0;

      // 4. 查询复查情况 (参考 reexam-statistics.service.ts 逻辑)
      const reexamParams: any[] = [staffId, startDate, endDate, staffId, startDate, endDate];
      let reexamQuery = `
        SELECT 
          COUNT(DISTINCT followup_id) as total_followups,
          COUNT(DISTINCT CASE WHEN has_reexam = 1 THEN followup_id END) as reexam_count
        FROM (
          -- 有随访记录的任务
          SELECT 
            fr.id as followup_id,
            CASE WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.Customer_ID = o1.Customer_ID
              AND o2.Order_Time > fr.create_time
              AND o2.ID != o1.ID
            ) THEN 1 ELSE 0 END as has_reexam
          FROM Followup_Record fr
          INNER JOIN Followup_Task ft ON fr.task_id = ft.id
          LEFT JOIN orders o1 ON ft.order_id = o1.ID
          WHERE ft.staff_id = ?
          AND DATE(fr.create_time) BETWEEN ? AND ?
          
          UNION ALL
          
          -- 已完成但无随访记录的任务
          SELECT 
            ft.id as followup_id,
            CASE WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.Customer_ID = o1.Customer_ID
              AND o2.Order_Time > ft.startDateTime
              AND o2.ID != o1.ID
            ) THEN 1 ELSE 0 END as has_reexam
          FROM Followup_Task ft
          LEFT JOIN orders o1 ON ft.order_id = o1.ID
          WHERE ft.staff_id = ?
          AND ft.status = 'completed'
          AND NOT EXISTS (SELECT 1 FROM Followup_Record fr_inner WHERE fr_inner.task_id = ft.id)
          AND DATE(ft.startDateTime) BETWEEN ? AND ?
        ) combined
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          const dictIdPlaceholders = dictIdArray.map(() => '?').join(',');
          // 为第一个查询（有随访记录）添加过滤
          reexamQuery = reexamQuery.replace(
            'WHERE ft.staff_id = ?',
            `WHERE ft.staff_id = ? AND ft.dict_id IN (${dictIdPlaceholders})`
          );
          // 为第二个查询（已完成但无随访记录）添加过滤
          reexamQuery = reexamQuery.replace(
            'WHERE ft.staff_id = ?\n          AND ft.status',
            `WHERE ft.staff_id = ? AND ft.dict_id IN (${dictIdPlaceholders})\n          AND ft.status`
          );
          // 插入dictIds参数（需要两次，每个查询一次）
          reexamParams.splice(3, 0, ...dictIdArray); // 第一个查询后面
          reexamParams.splice(7 + dictIdArray.length, 0, ...dictIdArray); // 第二个查询后面
        }
      }

      const reexamResult = await this.dataSource.query(reexamQuery, reexamParams);
      const totalFollowupsWithReexam = parseInt(reexamResult[0]?.total_followups || '0', 10);
      const reexamCount = parseInt(reexamResult[0]?.reexam_count || '0', 10);
      const reexamRate = totalFollowupsWithReexam > 0 ? (reexamCount / totalFollowupsWithReexam) * 100 : 0;

      // 5. 计算综合评分
      // 工作量得分 (50分): 基于任务数和通话数
      // 任务数满分标准：80任务，通话数满分标准：150通话
      const workloadScore = Math.min(
        50,
        (taskCount / 80) * 30 + (callCount / 150) * 20,
      );

      // 效率得分 (30分): 完成率15分 + 接通率15分
      const efficiencyScore =
        (completionRate / 100) * 15 +
        (connectionRate / 100) * 15;

      // 质量得分 (20分): 配合度15分 + 复查率5分
      const qualityScore = (cooperationRate / 100) * 15 + (reexamRate / 100) * 5;

      // 综合得分
      const totalScore = parseFloat(
        (workloadScore + efficiencyScore + qualityScore).toFixed(2),
      );

      return {
        staffId,
        staffName,
        workloadScore: parseFloat(workloadScore.toFixed(2)),
        efficiencyScore: parseFloat(efficiencyScore.toFixed(2)),
        qualityScore: parseFloat(qualityScore.toFixed(2)),
        totalScore,
        rank: 0,
        taskCount,
        callCount,
        workDuration,
        completionRate: parseFloat(completionRate.toFixed(2)),
        connectionRate: parseFloat(connectionRate.toFixed(2)),
        avgCallDuration: parseFloat(avgCallDuration.toFixed(0)),
        cooperationRate: parseFloat(cooperationRate.toFixed(2)),
        reexamCount: reexamCount,
        reexamRate: parseFloat(reexamRate.toFixed(2)),
      };
    } catch (error) {
      this.logger.error(
        `获取客服 ${staffName} 绩效数据失败: ${error.message}`,
        error.stack,
      );
      return {
        staffId,
        staffName,
        workloadScore: 0,
        efficiencyScore: 0,
        qualityScore: 0,
        totalScore: 0,
        rank: 0,
        taskCount: 0,
        callCount: 0,
        workDuration: 0,
        completionRate: 0,
        connectionRate: 0,
        avgCallDuration: 0,
        cooperationRate: 0,
        reexamCount: 0,
        reexamRate: 0,
      };
    }
  }

  /**
   * 处理时间范围
   */
  private processTimeRange(query: PerformanceQueryDto): {
    startDate: string;
    endDate: string;
  } {
    if (query.startDate && query.endDate) {
      return {
        startDate: query.startDate,
        endDate: query.endDate,
      };
    }

    const now = new Date();
    const formatLocalDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    let startDate: string;
    let endDate: string;

    switch (query.timeRange) {
      case 'today':
        startDate = formatLocalDate(now);
        endDate = startDate;
        break;
      case 'yesterday': {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        startDate = formatLocalDate(yesterday);
        endDate = startDate;
        break;
      }
      case 'thisWeek':
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        startDate = formatLocalDate(monday);
        endDate = formatLocalDate(now);
        break;
      case 'lastWeek': {
        const dayOfWeek = now.getDay();
        const lastMonday = new Date(now);
        lastMonday.setDate(
          now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) - 7,
        );
        const lastSunday = new Date(lastMonday);
        lastSunday.setDate(lastMonday.getDate() + 6);
        startDate = formatLocalDate(lastMonday);
        endDate = formatLocalDate(lastSunday);
        break;
      }
      case 'thisMonth':
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(firstDay);
        endDate = formatLocalDate(now);
        break;
      case 'lastMonth':
        const firstDayLastMonth = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        );
        const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        startDate = formatLocalDate(firstDayLastMonth);
        endDate = formatLocalDate(lastDayLastMonth);
        break;
      case 'last7Days': {
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 6);
        startDate = formatLocalDate(sevenDaysAgo);
        endDate = formatLocalDate(now);
        break;
      }
      case 'last30Days': {
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 29);
        startDate = formatLocalDate(thirtyDaysAgo);
        endDate = formatLocalDate(now);
        break;
      }
      case 'last90Days': {
        const ninetyDaysAgo = new Date(now);
        ninetyDaysAgo.setDate(now.getDate() - 89);
        startDate = formatLocalDate(ninetyDaysAgo);
        endDate = formatLocalDate(now);
        break;
      }
      case 'thisQuarter':
        const currentMonth = now.getMonth();
        const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
        const firstDayOfQuarter = new Date(
          now.getFullYear(),
          quarterStartMonth,
          1,
        );
        startDate = formatLocalDate(firstDayOfQuarter);
        endDate = formatLocalDate(now);
        break;
      case 'lastQuarter': {
        const currentMonth = now.getMonth();
        const lastQuarterStartMonth = Math.floor((currentMonth - 3) / 3) * 3;
        const lastQuarterYear =
          lastQuarterStartMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
        const adjustedStartMonth =
          lastQuarterStartMonth < 0 ? lastQuarterStartMonth + 12 : lastQuarterStartMonth;
        const firstDayOfLastQuarter = new Date(lastQuarterYear, adjustedStartMonth, 1);
        const lastDayOfLastQuarter = new Date(lastQuarterYear, adjustedStartMonth + 3, 0);
        startDate = formatLocalDate(firstDayOfLastQuarter);
        endDate = formatLocalDate(lastDayOfLastQuarter);
        break;
      }
      case 'thisYear':
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        startDate = formatLocalDate(firstDayOfYear);
        endDate = formatLocalDate(now);
        break;
      case 'lastYear': {
        const firstDayOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
        const lastDayOfLastYear = new Date(now.getFullYear() - 1, 11, 31);
        startDate = formatLocalDate(firstDayOfLastYear);
        endDate = formatLocalDate(lastDayOfLastYear);
        break;
      }
      default:
        const defaultFirstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(defaultFirstDay);
        endDate = formatLocalDate(now);
    }

    return { startDate, endDate };
  }

  /**
   * 获取客服列表
   */
  private async getStaffList(
    staffIds?: string,
  ): Promise<Array<{ id: number; name: string }>> {
    try {
      let query = `
        SELECT U.ID as id, U.Name as name
        FROM User U
        WHERE U.Enable = 1
        AND U.PositionID = 3
      `;

      const params = [];

      if (staffIds) {
        const staffIdArray = staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          query += ` AND U.ID IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      query += ` ORDER BY U.Name`;

      const result = await this.dataSource.query(query, params);
      return result;
    } catch (error) {
      this.logger.error(`获取客服列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取任务类型列表
   */
  async getTaskTypes(): Promise<Array<{ id: number; name: string }>> {
    try {
      const query = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
        ORDER BY sort_order, id
      `;
      const result = await this.dataSource.query(query);
      return result;
    } catch (error) {
      this.logger.error(`获取任务类型列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取所有客服列表
   */
  async getAllStaff(): Promise<Array<{ id: number; name: string }>> {
    try {
      const query = `
        SELECT U.ID as id, U.Name as name
        FROM User U
        WHERE U.Enable = 1
        AND U.PositionID = 3
        ORDER BY U.Name
      `;
      const result = await this.dataSource.query(query);
      return result;
    } catch (error) {
      this.logger.error(`获取客服列表失败: ${error.message}`, error.stack);
      return [];
    }
  }
}
