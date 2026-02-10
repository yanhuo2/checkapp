import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 时间趋势数据接口
 */
export interface TrendData {
  date: string;
  taskCount: number;
  completedCount: number;
  completionRate: number;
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
   * 获取时间趋势数据（按任务类型分组）
   */
  async getTimeTrend(query: TrendQueryDto): Promise<any> {
    this.logger.log(`获取时间趋势数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const granularity = query.granularity || 'day';

      let groupBy: string;

      switch (granularity) {
        case 'hour':
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%m-%d %H:00:00")';
          break;
        case 'week':
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%u")';
          break;
        case 'month':
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%m")';
          break;
        default:
          groupBy = 'DATE_FORMAT(t.startDateTime, "%Y-%m-%d")';
      }

      const params: any[] = [startDate, endDate];
      let queryStr = `
        SELECT 
          ${groupBy} as date,
          ftd.id as dict_id,
          ftd.name as dict_name,
          COUNT(DISTINCT t.id) as task_count,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
          CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
          ELSE 0 END as completion_rate
        FROM Followup_Task t
        INNER JOIN Followup_Task_Dict ftd ON t.dict_id = ftd.id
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
        GROUP BY ${groupBy}, ftd.id, ftd.name
        ORDER BY date, ftd.sort_order, ftd.id
      `;

      const result = await this.dataSource.query(queryStr, params);

      // 重组数据：按日期分组，每个日期包含各任务类型的数据
      const dataByDate = new Map<string, any>();
      const taskTypes = new Set<string>();

      result.forEach((row: any) => {
        const date = row.date;
        const dictId = parseInt(row.dict_id, 10);
        const dictName = row.dict_name;
        
        taskTypes.add(JSON.stringify({ id: dictId, name: dictName }));

        if (!dataByDate.has(date)) {
          dataByDate.set(date, {
            date,
            byTaskType: {},
            totalTaskCount: 0,
            totalCompletedCount: 0,
          });
        }

        const dateData = dataByDate.get(date);
        dateData.byTaskType[dictId] = {
          dictId,
          dictName,
          taskCount: parseInt(row.task_count || '0', 10),
          completedCount: parseInt(row.completed_count || '0', 10),
          completionRate: parseFloat((parseFloat(row.completion_rate || '0') || 0).toFixed(2)),
        };
        dateData.totalTaskCount += parseInt(row.task_count || '0', 10);
        dateData.totalCompletedCount += parseInt(row.completed_count || '0', 10);
      });

      // 计算总完成率
      dataByDate.forEach((dateData) => {
        dateData.totalCompletionRate = dateData.totalTaskCount > 0
          ? parseFloat(((dateData.totalCompletedCount / dateData.totalTaskCount) * 100).toFixed(2))
          : 0;
      });

      // 转换为数组并返回
      const timeSeriesData = Array.from(dataByDate.values());
      const taskTypeList = Array.from(taskTypes).map(str => JSON.parse(str));

      return {
        timeSeriesData,
        taskTypes: taskTypeList,
      };
    } catch (error) {
      this.logger.error(
        `获取时间趋势数据失败: ${error.message}`,
        error.stack,
      );
      return { timeSeriesData: [], taskTypes: [] };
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
   * 获取任务分布统计（用于饼图）
   */
  async getTaskDistribution(query: TrendQueryDto): Promise<any[]> {
    this.logger.log(`获取任务分布统计: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const params: any[] = [startDate, endDate];

      let queryStr = `
        SELECT 
          ftd.id as dict_id,
          ftd.name as dict_name,
          COUNT(DISTINCT t.id) as task_count,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
          CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
          ELSE 0 END as completion_rate
        FROM Followup_Task t
        INNER JOIN Followup_Task_Dict ftd ON t.dict_id = ftd.id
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
        GROUP BY ftd.id, ftd.name
        ORDER BY task_count DESC, ftd.sort_order, ftd.id
      `;

      const result = await this.dataSource.query(queryStr, params);

      return result.map((row: any) => ({
        dictId: parseInt(row.dict_id, 10),
        dictName: row.dict_name,
        taskCount: parseInt(row.task_count || '0', 10),
        completedCount: parseInt(row.completed_count || '0', 10),
        completionRate: parseFloat((parseFloat(row.completion_rate || '0') || 0).toFixed(2)),
      }));
    } catch (error) {
      this.logger.error(
        `获取任务分布统计失败: ${error.message}`,
        error.stack,
      );
      return [];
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
        SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
        CASE WHEN COUNT(DISTINCT t.id) > 0 THEN
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT t.id)
        ELSE 0 END as completion_rate
      FROM Followup_Task t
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
      completedCount: parseInt(result[0]?.completed_count || '0', 10),
      completionRate: parseFloat((parseFloat(result[0]?.completion_rate || '0') || 0).toFixed(2)),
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
      case 'last30Days':
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 29);
        startDate = formatLocalDate(thirtyDaysAgo);
        endDate = formatLocalDate(now);
        break;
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
