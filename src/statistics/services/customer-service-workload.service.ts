import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 客服工作量统计数据接口
 */
export interface CustomerServiceWorkloadData {
  staffId: number;
  staffName: string;
  assignedTasks: number;
  completedTasks: number;
  completionRate: string;
  totalCalls: number;
  connectedCalls: number;
  connectionRate: string;
  totalDuration: number;
  avgDuration: string;
  avgDailyTasks: string;
  avgDailyCalls: string;
}

/**
 * 查询参数接口
 */
export interface WorkloadQueryDto {
  startDate?: string;
  endDate?: string;
  staffIds?: string;
  dictIds?: string;
  timeRange?:
    | 'day'
    | 'week'
    | 'month'
    | 'custom'
    | 'today'
    | 'yesterday'
    | 'thisWeek'
    | 'lastWeek'
    | 'thisMonth'
    | 'lastMonth'
    | 'last7Days'
    | 'last30Days'
    | 'last90Days'
    | 'thisQuarter'
    | 'lastQuarter'
    | 'lastYear'
    | 'thisYear';
}

/**
 * 客服工作量汇总服务
 * 负责统计客服的工作量数据
 */
@Injectable()
export class CustomerServiceWorkloadService {
  private readonly logger = new Logger(CustomerServiceWorkloadService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取客服工作量统计数据
   */
  async getWorkloadStatistics(
    query: WorkloadQueryDto,
  ): Promise<CustomerServiceWorkloadData[]> {
    console.log(`[CustomerServiceWorkloadService] 获取客服工作量统计: ${JSON.stringify(query)}`);

    try {
      // 1. 处理时间范围
      const { startDate, endDate } = this.processTimeRange(query);
      console.log(`[CustomerServiceWorkloadService] 统计时间范围: ${startDate} ~ ${endDate}`);

      // 2. 计算工作天数
      const workingDays = this.calculateWorkingDays(startDate, endDate);
      this.logger.log(`工作天数: ${workingDays}`);

      // 3. 获取客服列表
      const staffList = await this.getStaffList(query.staffIds);
      this.logger.log(`查询到 ${staffList.length} 个客服`);

      if (staffList.length === 0) {
        return [];
      }

      // 4. 为每个客服统计数据
      const results: CustomerServiceWorkloadData[] = [];

      for (const staff of staffList) {
        const workloadData = await this.getStaffWorkloadData(
          staff.id,
          staff.name,
          startDate,
          endDate,
          workingDays,
          query.dictIds,
        );
        results.push(workloadData);
      }

      // 5. 按分配任务数降序排序
      results.sort((a, b) => b.assignedTasks - a.assignedTasks);

      return results;
    } catch (error) {
      this.logger.error(
        `获取客服工作量统计失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 处理时间范围
   */
  private processTimeRange(query: WorkloadQueryDto): {
    startDate: string;
    endDate: string;
  } {
    let startDate: string;
    let endDate: string;

    const now = new Date();
    // 获取本地时间字符串，避免时区问题
    const formatLocalDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    // 如果提供了自定义日期，直接使用
    if (query.startDate && query.endDate) {
      return {
        startDate: query.startDate,
        endDate: query.endDate,
      };
    }

    // 根据时间范围类型计算日期
    switch (query.timeRange) {
      case 'today':
      case 'day': // 兼容旧版本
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
      case 'week': { // 兼容旧版本
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        startDate = formatLocalDate(monday);
        endDate = formatLocalDate(now);
        break;
      }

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
      case 'month': { // 兼容旧版本
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(firstDay);
        endDate = formatLocalDate(now);
        break;
      }

      case 'lastMonth': {
        const firstDayLastMonth = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        );
        const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        startDate = formatLocalDate(firstDayLastMonth);
        endDate = formatLocalDate(lastDayLastMonth);
        break;
      }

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

      case 'thisQuarter': {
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
      }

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

      case 'thisYear': {
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        startDate = formatLocalDate(firstDayOfYear);
        endDate = formatLocalDate(now);
        break;
      }

      case 'lastYear': {
        const firstDayOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
        const lastDayOfLastYear = new Date(now.getFullYear() - 1, 11, 31);
        startDate = formatLocalDate(firstDayOfLastYear);
        endDate = formatLocalDate(lastDayOfLastYear);
        break;
      }

      default:
        // 默认本月
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(firstDay);
        endDate = formatLocalDate(now);
    }

    return { startDate, endDate };
  }

  /**
   * 计算工作天数
   */
  private calculateWorkingDays(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  }

  /**
   * 获取客服列表（只返回健管师 PositionID=3）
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
   * 获取单个客服的工作量数据
   */
  private async getStaffWorkloadData(
    staffId: number,
    staffName: string,
    startDate: string,
    endDate: string,
    workingDays: number,
    dictIds?: string,
  ): Promise<CustomerServiceWorkloadData> {
    try {
      // 1. 查询分配任务数和完成任务数
      // 使用startDateTime字段统计，与随访任务列表页面保持一致
      const taskParams: any[] = [staffId, startDate, endDate];
      let taskQuery = `
        SELECT 
          COUNT(DISTINCT t.id) as assigned_tasks,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks
        FROM Followup_Task t
        WHERE t.staff_id = ?
        AND DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          taskQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          taskParams.push(...dictIdArray);
        }
      }

      console.log(`[CustomerServiceWorkloadService] 执行任务查询 - staffId: ${staffId}, 参数: ${JSON.stringify(taskParams)}`);
      const taskResult = await this.dataSource.query(taskQuery, taskParams);
      console.log(`[CustomerServiceWorkloadService] 任务查询结果 - staffId: ${staffId}, assigned: ${taskResult[0]?.assigned_tasks}, completed: ${taskResult[0]?.completed_tasks}`);
      const assignedTasks = parseInt(taskResult[0]?.assigned_tasks || '0', 10);
      const completedTasks = parseInt(
        taskResult[0]?.completed_tasks || '0',
        10,
      );
      const completionRate =
        assignedTasks > 0
          ? ((completedTasks / assignedTasks) * 100).toFixed(2) + '%'
          : '0.00%';

      // 2. 查询通话数据
      const callParams: any[] = [staffId, startDate, endDate];
      let callQuery = `
        SELECT 
          COUNT(DISTINCT tr.id) as total_calls,
          SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) as connected_calls,
          SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) as total_duration
        FROM Tel_Record tr
        INNER JOIN Followup_Record fr ON tr.session_id = fr.session_id
        INNER JOIN Followup_Task t ON fr.task_id = t.id
        WHERE t.staff_id = ?
        AND DATE(FROM_UNIXTIME(tr.time)) BETWEEN ? AND ?
      `;

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          callQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          callParams.push(...dictIdArray);
        }
      }

      const callResult = await this.dataSource.query(callQuery, callParams);
      const totalCalls = parseInt(callResult[0]?.total_calls || '0', 10);
      const connectedCalls = parseInt(
        callResult[0]?.connected_calls || '0',
        10,
      );
      const totalDuration = parseInt(callResult[0]?.total_duration || '0', 10);
      const connectionRate =
        totalCalls > 0
          ? ((connectedCalls / totalCalls) * 100).toFixed(2) + '%'
          : '0.00%';
      const avgDuration =
        connectedCalls > 0
          ? (totalDuration / connectedCalls).toFixed(0) + '秒'
          : '0秒';

      // 3. 计算人均指标
      const avgDailyTasks =
        workingDays > 0
          ? (assignedTasks / workingDays).toFixed(1)
          : '0.0';
      const avgDailyCalls =
        workingDays > 0 ? (totalCalls / workingDays).toFixed(1) : '0.0';

      return {
        staffId,
        staffName,
        assignedTasks,
        completedTasks,
        completionRate,
        totalCalls,
        connectedCalls,
        connectionRate,
        totalDuration,
        avgDuration,
        avgDailyTasks,
        avgDailyCalls,
      };
    } catch (error) {
      this.logger.error(
        `获取客服 ${staffName} 工作量数据失败: ${error.message}`,
        error.stack,
      );
      return {
        staffId,
        staffName,
        assignedTasks: 0,
        completedTasks: 0,
        completionRate: '0.00%',
        totalCalls: 0,
        connectedCalls: 0,
        connectionRate: '0.00%',
        totalDuration: 0,
        avgDuration: '0秒',
        avgDailyTasks: '0.0',
        avgDailyCalls: '0.0',
      };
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
   * 获取所有客服列表（只返回健管师 PositionID=3）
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

  /**
   * 获取汇总统计数据
   */
  async getSummaryStatistics(
    query: WorkloadQueryDto,
  ): Promise<{
    totalAssignedTasks: number;
    totalCompletedTasks: number;
    totalCalls: number;
    totalConnectedCalls: number;
    totalDuration: number;
  }> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);

      const params: any[] = [startDate, endDate];
      let taskQuery = `
        SELECT 
          COUNT(DISTINCT t.id) as total_assigned,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as total_completed
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds
          .split(',')
          .filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          taskQuery += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          taskQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      const taskResult = await this.dataSource.query(taskQuery, params);

      const callParams: any[] = [startDate, endDate];
      let callQuery = `
        SELECT 
          COUNT(DISTINCT tr.id) as total_calls,
          SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) as total_connected,
          SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) as total_duration
        FROM Tel_Record tr
        INNER JOIN Followup_Record fr ON tr.session_id = fr.session_id
        INNER JOIN Followup_Task t ON fr.task_id = t.id
        WHERE DATE(FROM_UNIXTIME(tr.time)) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds
          .split(',')
          .filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          callQuery += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          callParams.push(...staffIdArray);
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          callQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          callParams.push(...dictIdArray);
        }
      }

      const callResult = await this.dataSource.query(callQuery, callParams);

      return {
        totalAssignedTasks: parseInt(
          taskResult[0]?.total_assigned || '0',
          10,
        ),
        totalCompletedTasks: parseInt(
          taskResult[0]?.total_completed || '0',
          10,
        ),
        totalCalls: parseInt(callResult[0]?.total_calls || '0', 10),
        totalConnectedCalls: parseInt(
          callResult[0]?.total_connected || '0',
          10,
        ),
        totalDuration: parseInt(callResult[0]?.total_duration || '0', 10),
      };
    } catch (error) {
      this.logger.error(
        `获取汇总统计数据失败: ${error.message}`,
        error.stack,
      );
      return {
        totalAssignedTasks: 0,
        totalCompletedTasks: 0,
        totalCalls: 0,
        totalConnectedCalls: 0,
        totalDuration: 0,
      };
    }
  }
}

