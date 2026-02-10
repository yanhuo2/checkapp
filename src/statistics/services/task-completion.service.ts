import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TaskCompletionQueryDto } from '../dto/task-completion-query.dto';
import {
  TaskCompletionData,
  TaskCompletionSummary,
} from '../interfaces/task-completion-data.interface';

/**
 * 任务完成情况统计服务
 */
@Injectable()
export class TaskCompletionService {
  private readonly logger = new Logger(TaskCompletionService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取任务完成情况统计
   */
  async getTaskCompletionStatistics(
    query: TaskCompletionQueryDto,
  ): Promise<TaskCompletionData[]> {
    this.logger.log(`获取任务完成情况统计: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      this.logger.log(`统计时间范围: ${startDate} ~ ${endDate}`);

      // 获取任务类型列表
      const taskTypes = await this.getFilteredTaskTypes(query.dictIds);
      this.logger.log(`查询到 ${taskTypes.length} 个任务类型`);

      if (taskTypes.length === 0) {
        return [];
      }

      const results: TaskCompletionData[] = [];

      for (const taskType of taskTypes) {
        const data = await this.getTaskTypeCompletionData(
          taskType.id,
          taskType.name,
          startDate,
          endDate,
          query.statuses,
        );
        results.push(data);
      }

      // 按任务总数降序排序
      results.sort((a, b) => b.totalTasks - a.totalTasks);

      return results;
    } catch (error) {
      this.logger.error(
        `获取任务完成情况统计失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取任务完成情况汇总统计
   */
  async getTaskCompletionSummary(
    query: TaskCompletionQueryDto,
  ): Promise<TaskCompletionSummary> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);

      const params: any[] = [startDate, endDate];
      let summaryQuery = `
        SELECT
          COUNT(DISTINCT t.id) as total_tasks,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
          SUM(CASE WHEN t.status = 'processing' THEN 1 ELSE 0 END) as processing_tasks,
          SUM(CASE WHEN t.status = 'pending' THEN 1 ELSE 0 END) as pending_tasks,
          SUM(CASE WHEN t.status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_tasks,
          SUM(CASE 
            WHEN t.status = 'completed' 
            AND t.update_time > t.endDateTime 
            THEN 1 
            ELSE 0 
          END) as overdue_tasks
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          summaryQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      if (query.statuses) {
        const statusArray = query.statuses
          .split(',')
          .filter((s) => s.trim())
          .map((s) => `'${s.trim()}'`);
        if (statusArray.length > 0) {
          summaryQuery += ` AND t.status IN (${statusArray.join(',')})`;
        }
      }

      const result = await this.dataSource.query(summaryQuery, params);

      return {
        totalTasks: parseInt(result[0]?.total_tasks || '0', 10),
        completedTasks: parseInt(result[0]?.completed_tasks || '0', 10),
        processingTasks: parseInt(result[0]?.processing_tasks || '0', 10),
        pendingTasks: parseInt(result[0]?.pending_tasks || '0', 10),
        cancelledTasks: parseInt(result[0]?.cancelled_tasks || '0', 10),
        overdueTasks: parseInt(result[0]?.overdue_tasks || '0', 10),
      };
    } catch (error) {
      this.logger.error(
        `获取任务完成情况汇总统计失败: ${error.message}`,
        error.stack,
      );
      return {
        totalTasks: 0,
        completedTasks: 0,
        processingTasks: 0,
        pendingTasks: 0,
        cancelledTasks: 0,
        overdueTasks: 0,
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
   * 处理时间范围
   */
  private processTimeRange(query: TaskCompletionQueryDto): {
    startDate: string;
    endDate: string;
  } {
    let startDate: string;
    let endDate: string;

    const now = new Date();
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
      case 'day':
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
      case 'week': {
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
      case 'month': {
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

      case 'last90Days': {
        const ninetyDaysAgo = new Date(now);
        ninetyDaysAgo.setDate(now.getDate() - 89);
        startDate = formatLocalDate(ninetyDaysAgo);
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
   * 获取指定任务类型列表（支持筛选）
   */
  private async getFilteredTaskTypes(
    dictIds?: string,
  ): Promise<Array<{ id: number; name: string }>> {
    try {
      let query = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
      `;
      const params: any[] = [];

      if (dictIds) {
        const dictIdArray = dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          query += ` AND id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      query += ` ORDER BY sort_order, id`;

      const result = await this.dataSource.query(query, params);
      return result;
    } catch (error) {
      this.logger.error(`获取任务类型列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取单个任务类型的完成情况数据
   */
  private async getTaskTypeCompletionData(
    dictId: number,
    dictName: string,
    startDate: string,
    endDate: string,
    statuses?: string,
  ): Promise<TaskCompletionData> {
    try {
      const params: any[] = [dictId, startDate, endDate];
      let taskQuery = `
        SELECT
          COUNT(DISTINCT t.id) as total_tasks,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
          SUM(CASE WHEN t.status = 'processing' THEN 1 ELSE 0 END) as processing_tasks,
          SUM(CASE WHEN t.status = 'pending' THEN 1 ELSE 0 END) as pending_tasks,
          SUM(CASE WHEN t.status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_tasks,
          AVG(
            CASE 
              WHEN t.status = 'completed' 
              AND t.update_time IS NOT NULL 
              AND t.update_time >= t.startDateTime
              AND TIMESTAMPDIFF(HOUR, t.startDateTime, t.update_time) <= 720
              THEN TIMESTAMPDIFF(MINUTE, t.startDateTime, t.update_time)
              ELSE NULL
            END
          ) as avg_completion_time,
          SUM(CASE 
            WHEN t.status = 'completed' 
            AND t.update_time > t.endDateTime 
            THEN 1 
            ELSE 0 
          END) as overdue_tasks
        FROM Followup_Task t
        WHERE t.dict_id = ?
        AND DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (statuses) {
        const statusArray = statuses
          .split(',')
          .filter((s) => s.trim())
          .map((s) => `'${s.trim()}'`);
        if (statusArray.length > 0) {
          taskQuery += ` AND t.status IN (${statusArray.join(',')})`;
        }
      }

      const result = await this.dataSource.query(taskQuery, params);

      const totalTasks = parseInt(result[0]?.total_tasks || '0', 10);
      const completedTasks = parseInt(result[0]?.completed_tasks || '0', 10);
      const processingTasks = parseInt(result[0]?.processing_tasks || '0', 10);
      const pendingTasks = parseInt(result[0]?.pending_tasks || '0', 10);
      const cancelledTasks = parseInt(result[0]?.cancelled_tasks || '0', 10);
      const avgCompletionTime = parseFloat(
        result[0]?.avg_completion_time || '0',
      );
      const overdueTasks = parseInt(result[0]?.overdue_tasks || '0', 10);

      const completionRate =
        totalTasks > 0
          ? ((completedTasks / totalTasks) * 100).toFixed(2) + '%'
          : '0.00%';

      const ontimeRate =
        completedTasks > 0
          ? (((completedTasks - overdueTasks) / completedTasks) * 100).toFixed(
              2,
            ) + '%'
          : '0.00%';

      return {
        dictId,
        dictName,
        totalTasks,
        completedTasks,
        processingTasks,
        pendingTasks,
        cancelledTasks,
        completionRate,
        avgCompletionTime: Math.round(avgCompletionTime),
        overdueTasks,
        ontimeRate,
      };
    } catch (error) {
      this.logger.error(
        `获取任务类型 ${dictName} 完成情况数据失败: ${error.message}`,
        error.stack,
      );
      return {
        dictId,
        dictName,
        totalTasks: 0,
        completedTasks: 0,
        processingTasks: 0,
        pendingTasks: 0,
        cancelledTasks: 0,
        completionRate: '0.00%',
        avgCompletionTime: 0,
        overdueTasks: 0,
        ontimeRate: '0.00%',
      };
    }
  }
}
