import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 时间趋势数据接口
 */
export interface TrendData {
  date: string;
  taskCount: number;
  completionRate: number;
  connectionRate: number;
  workDuration: number;
  avgDuration: number;
}

/**
 * 同比环比数据接口
 */
export interface ComparisonData {
  period: string;
  current: number;
  previous: number;
  changeRate: number;
  changeType: 'increase' | 'decrease' | 'stable';
}

/**
 * 峰值分析数据接口
 */
export interface PeakAnalysis {
  peakHour: number;
  peakDay: string;
  peakWeek: string;
  peakHourTasks: number;
  peakDayTasks: number;
  peakWeekTasks: number;
}

/**
 * 时间趋势查询参数接口
 */
export interface TrendQueryDto {
  startDate?: string;
  endDate?: string;
  staffIds?: string;
  dictIds?: string;
  timeRange?: string;
  granularity?: 'hour' | 'day' | 'week' | 'month';
  comparisonType?: 'yoy' | 'mom' | 'wow';
}

/**
 * 时间趋势分析服务
 * 负责分析随访业务的时间趋势和变化规律
 */
@Injectable()
export class TimeTrendService {
  private readonly logger = new Logger(TimeTrendService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取时间趋势数据
   */
  async getTimeTrend(query: TrendQueryDto): Promise<TrendData[]> {
    this.logger.log(`获取时间趋势数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const granularity = query.granularity || 'day';

      let dateFormat: string;
      let groupBy: string;

      switch (granularity) {
        case 'hour':
          dateFormat = '%Y-%m-%d %H:00:00';
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%m-%d %H:00:00")';
          break;
        case 'week':
          dateFormat = '%Y-%u周';
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%u")';
          break;
        case 'month':
          dateFormat = '%Y-%m';
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%m")';
          break;
        default:
          dateFormat = '%Y-%m-%d';
          groupBy = 'DATE(t.startDateTime)';
      }

      const params: any[] = [startDate, endDate];
      let queryStr = `
        SELECT 
          ${groupBy} as date,
          COUNT(DISTINCT t.id) as task_count,
          CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
          ELSE 0 END as completion_rate,
          CASE WHEN COUNT(DISTINCT tr.id) > 0 THEN
            SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT tr.id)
          ELSE 0 END as connection_rate,
          SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) as work_duration,
          CASE WHEN SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) > 0 THEN
            SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) / SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END)
          ELSE 0 END as avg_duration
        FROM Followup_Task t
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id
        LEFT JOIN Tel_Record tr ON fr.recording_id = tr.id
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          queryStr += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          queryStr += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      queryStr += `
        GROUP BY ${groupBy}
        ORDER BY date
      `;

      const result = await this.dataSource.query(queryStr, params);

      return result.map((row: any) => ({
        date: row.date,
        taskCount: parseInt(row.task_count || '0', 10),
        completionRate: parseFloat((parseFloat(row.completion_rate || '0') || 0).toFixed(2)),
        connectionRate: parseFloat((parseFloat(row.connection_rate || '0') || 0).toFixed(2)),
        workDuration: parseInt(row.work_duration || '0', 10),
        avgDuration: parseFloat((parseFloat(row.avg_duration || '0') || 0).toFixed(0)),
      }));
    } catch (error) {
      this.logger.error(
        `获取时间趋势数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取同比环比数据
   */
  async getComparison(query: TrendQueryDto): Promise<ComparisonData[]> {
    this.logger.log(`获取同比环比数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const comparisonType = query.comparisonType || 'mom';

      // 计算对比期间
      const currentStart = new Date(startDate);
      const currentEnd = new Date(endDate);
      const diffDays = Math.ceil(
        (currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24),
      );

      let previousStart: Date;
      let previousEnd: Date;

      switch (comparisonType) {
        case 'yoy': // 同比（去年同期）
          previousStart = new Date(currentStart);
          previousStart.setFullYear(currentStart.getFullYear() - 1);
          previousEnd = new Date(currentEnd);
          previousEnd.setFullYear(currentEnd.getFullYear() - 1);
          break;
        case 'wow': // 周环比
          previousStart = new Date(currentStart);
          previousStart.setDate(currentStart.getDate() - 7);
          previousEnd = new Date(currentEnd);
          previousEnd.setDate(currentEnd.getDate() - 7);
          break;
        default: // 月环比
          previousStart = new Date(currentStart);
          previousStart.setMonth(currentStart.getMonth() - 1);
          previousEnd = new Date(currentEnd);
          previousEnd.setMonth(currentEnd.getMonth() - 1);
      }

      const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      // 获取当前期间数据
      const currentData = await this.getPeriodData(
        formatDate(currentStart),
        formatDate(currentEnd),
        query.staffIds,
        query.dictIds,
      );

      // 获取对比期间数据
      const previousData = await this.getPeriodData(
        formatDate(previousStart),
        formatDate(previousEnd),
        query.staffIds,
        query.dictIds,
      );

      const comparisons: ComparisonData[] = [
        {
          period: '任务数',
          current: currentData.taskCount,
          previous: previousData.taskCount,
          changeRate: this.calculateChangeRate(
            currentData.taskCount,
            previousData.taskCount,
          ),
          changeType: this.getChangeType(
            currentData.taskCount,
            previousData.taskCount,
          ),
        },
        {
          period: '完成率',
          current: currentData.completionRate,
          previous: previousData.completionRate,
          changeRate: this.calculateChangeRate(
            currentData.completionRate,
            previousData.completionRate,
          ),
          changeType: this.getChangeType(
            currentData.completionRate,
            previousData.completionRate,
          ),
        },
        {
          period: '接通率',
          current: currentData.connectionRate,
          previous: previousData.connectionRate,
          changeRate: this.calculateChangeRate(
            currentData.connectionRate,
            previousData.connectionRate,
          ),
          changeType: this.getChangeType(
            currentData.connectionRate,
            previousData.connectionRate,
          ),
        },
        {
          period: '工作时长',
          current: currentData.workDuration,
          previous: previousData.workDuration,
          changeRate: this.calculateChangeRate(
            currentData.workDuration,
            previousData.workDuration,
          ),
          changeType: this.getChangeType(
            currentData.workDuration,
            previousData.workDuration,
          ),
        },
      ];

      return comparisons;
    } catch (error) {
      this.logger.error(
        `获取同比环比数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取峰值分析数据
   */
  async getPeakAnalysis(query: TrendQueryDto): Promise<PeakAnalysis> {
    this.logger.log(`获取峰值分析数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const params: any[] = [startDate, endDate];

      // 1. 按小时统计
      let hourQuery = `
        SELECT 
          HOUR(t.startDateTime) as hour,
          COUNT(DISTINCT t.id) as task_count
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          hourQuery += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          hourQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      hourQuery += `
        GROUP BY HOUR(t.startDateTime)
        ORDER BY task_count DESC
        LIMIT 1
      `;

      const hourResult = await this.dataSource.query(hourQuery, params);

      // 2. 按日期统计
      const dayParams = [...params];
      let dayQuery = `
        SELECT 
          DATE(t.startDateTime) as day,
          COUNT(DISTINCT t.id) as task_count
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          dayQuery += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          dayQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
        }
      }

      dayQuery += `
        GROUP BY DATE(t.startDateTime)
        ORDER BY task_count DESC
        LIMIT 1
      `;

      const dayResult = await this.dataSource.query(dayQuery, dayParams);

      // 3. 按周统计
      const weekParams = [...params];
      let weekQuery = `
        SELECT 
          DATE_FORMAT(t.startDateTime, '%Y-%u') as week,
          COUNT(DISTINCT t.id) as task_count
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          weekQuery += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          weekQuery += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
        }
      }

      weekQuery += `
        GROUP BY DATE_FORMAT(t.startDateTime, '%Y-%u')
        ORDER BY task_count DESC
        LIMIT 1
      `;

      const weekResult = await this.dataSource.query(weekQuery, weekParams);

      return {
        peakHour: parseInt(hourResult[0]?.hour || '0', 10),
        peakDay: dayResult[0]?.day || '',
        peakWeek: weekResult[0]?.week || '',
        peakHourTasks: parseInt(hourResult[0]?.task_count || '0', 10),
        peakDayTasks: parseInt(dayResult[0]?.task_count || '0', 10),
        peakWeekTasks: parseInt(weekResult[0]?.task_count || '0', 10),
      };
    } catch (error) {
      this.logger.error(
        `获取峰值分析数据失败: ${error.message}`,
        error.stack,
      );
      return {
        peakHour: 0,
        peakDay: '',
        peakWeek: '',
        peakHourTasks: 0,
        peakDayTasks: 0,
        peakWeekTasks: 0,
      };
    }
  }

  /**
   * 获取日历热力图数据
   */
  async getCalendarHeatmap(query: TrendQueryDto): Promise<any[]> {
    this.logger.log(`获取日历热力图数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const params: any[] = [startDate, endDate];

      let queryStr = `
        SELECT 
          DATE(t.startDateTime) as date,
          COUNT(DISTINCT t.id) as task_count
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          queryStr += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          queryStr += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
          params.push(...dictIdArray);
        }
      }

      queryStr += `
        GROUP BY DATE(t.startDateTime)
        ORDER BY date
      `;

      const result = await this.dataSource.query(queryStr, params);

      return result.map((row: any) => ({
        date: row.date,
        value: parseInt(row.task_count || '0', 10),
      }));
    } catch (error) {
      this.logger.error(
        `获取日历热力图数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取指定期间的汇总数据
   */
  private async getPeriodData(
    startDate: string,
    endDate: string,
    staffIds?: string,
    dictIds?: string,
  ): Promise<any> {
    const params: any[] = [startDate, endDate];
    let queryStr = `
      SELECT 
        COUNT(DISTINCT t.id) as task_count,
        CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
        ELSE 0 END as completion_rate,
        CASE WHEN COUNT(DISTINCT tr.id) > 0 THEN
          SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT tr.id)
        ELSE 0 END as connection_rate,
        SUM(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE 0 END) as work_duration
      FROM Followup_Task t
      LEFT JOIN Followup_Record fr ON t.id = fr.task_id
      LEFT JOIN Tel_Record tr ON fr.recording_id = tr.id
      WHERE DATE(t.startDateTime) BETWEEN ? AND ?
    `;

    if (staffIds) {
      const staffIdArray = staffIds.split(',').filter((id) => id.trim());
      if (staffIdArray.length > 0) {
        queryStr += ` AND t.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
        params.push(...staffIdArray);
      }
    }

    if (dictIds) {
      const dictIdArray = dictIds.split(',').filter((id) => id.trim());
      if (dictIdArray.length > 0) {
        queryStr += ` AND t.dict_id IN (${dictIdArray.map(() => '?').join(',')})`;
        params.push(...dictIdArray);
      }
    }

    const result = await this.dataSource.query(queryStr, params);

    return {
      taskCount: parseInt(result[0]?.task_count || '0', 10),
      completionRate: parseFloat((parseFloat(result[0]?.completion_rate || '0') || 0).toFixed(2)),
      connectionRate: parseFloat((parseFloat(result[0]?.connection_rate || '0') || 0).toFixed(2)),
      workDuration: parseInt(result[0]?.work_duration || '0', 10),
    };
  }

  /**
   * 计算变化率
   */
  private calculateChangeRate(current: number, previous: number): number {
    if (previous === 0) {
      return current > 0 ? 100 : 0;
    }
    return parseFloat((((current - previous) / previous) * 100).toFixed(2));
  }

  /**
   * 获取变化类型
   */
  private getChangeType(
    current: number,
    previous: number,
  ): 'increase' | 'decrease' | 'stable' {
    const diff = current - previous;
    if (Math.abs(diff) < 0.01) {
      return 'stable';
    }
    return diff > 0 ? 'increase' : 'decrease';
  }

  /**
   * 处理时间范围
   */
  private processTimeRange(query: TrendQueryDto): {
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
      case 'thisWeek':
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        startDate = formatLocalDate(monday);
        endDate = formatLocalDate(now);
        break;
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
      case 'last30Days':
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 29);
        startDate = formatLocalDate(thirtyDaysAgo);
        endDate = formatLocalDate(now);
        break;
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
      case 'thisYear':
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        startDate = formatLocalDate(firstDayOfYear);
        endDate = formatLocalDate(now);
        break;
      default:
        const defaultFirstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(defaultFirstDay);
        endDate = formatLocalDate(now);
    }

    return { startDate, endDate };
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
