import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * 复查数据接口
 */
export interface ReexamData {
  staffId: number;
  staffName: string;
  totalFollowups: number;
  reexamCount: number;
  reexamRate: number;
  avgDaysToReexam: number;
}

/**
 * 复查趋势数据接口
 */
export interface ReexamTrendData {
  date: string;
  followupCount: number;
  reexamCount: number;
  reexamRate: number;
}

/**
 * 复查查询参数接口
 */
export interface ReexamQueryDto {
  startDate?: string;
  endDate?: string;
  staffIds?: string;
  timeRange?: string;
}

/**
 * 复查情况统计服务
 * 统计客户复查情况，判定规则：
 * 1. 客户首次体检（订单A）
 * 2. 客服进行随访，提交随访记录
 * 3. 客户在随访后产生新的体检订单（订单B）
 * 4. 订单B的时间 > 随访记录的时间 → 认定为有效复查
 */
@Injectable()
export class ReexamStatisticsService {
  private readonly logger = new Logger(ReexamStatisticsService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取复查统计数据
   */
  async getReexamStatistics(query: ReexamQueryDto): Promise<ReexamData[]> {
    this.logger.log(`获取复查统计数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      this.logger.log(`统计时间范围: ${startDate} ~ ${endDate}`);

      const staffList = await this.getStaffList(query.staffIds);
      this.logger.log(`查询到 ${staffList.length} 个客服`);

      if (staffList.length === 0) {
        return [];
      }

      const results: ReexamData[] = [];

      for (const staff of staffList) {
        const reexamData = await this.getStaffReexamData(
          staff.id,
          staff.name,
          startDate,
          endDate,
        );
        results.push(reexamData);
      }

      // 按复查率降序排序
      results.sort((a, b) => b.reexamRate - a.reexamRate);

      return results;
    } catch (error) {
      this.logger.error(
        `获取复查统计数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取复查趋势数据
   */
  async getReexamTrend(query: ReexamQueryDto): Promise<ReexamTrendData[]> {
    this.logger.log(`获取复查趋势数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);

      const params: any[] = [startDate, endDate];
      let queryStr = `
        SELECT 
          DATE(fr.create_time) as date,
          COUNT(DISTINCT fr.id) as followup_count,
          COUNT(DISTINCT CASE 
            WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ) THEN fr.id 
          END) as reexam_count,
          CASE WHEN COUNT(DISTINCT fr.id) > 0 THEN
            COUNT(DISTINCT CASE 
              WHEN EXISTS (
                SELECT 1 FROM orders o2
                WHERE o2.PatientID = o1.PatientID
                AND o2.CreateTime > fr.create_time
                AND o2.id != o1.id
              ) THEN fr.id 
            END) * 100.0 / COUNT(DISTINCT fr.id)
          ELSE 0 END as reexam_rate
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN orders o1 ON ft.order_id = o1.id
        WHERE DATE(fr.create_time) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          queryStr += ` AND ft.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      queryStr += `
        GROUP BY DATE(fr.create_time)
        ORDER BY date
      `;

      const result = await this.dataSource.query(queryStr, params);

      return result.map((row: any) => ({
        date: row.date,
        followupCount: parseInt(row.followup_count || '0', 10),
        reexamCount: parseInt(row.reexam_count || '0', 10),
        reexamRate: parseFloat((row.reexam_rate || 0).toFixed(2)),
      }));
    } catch (error) {
      this.logger.error(
        `获取复查趋势数据失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取汇总数据
   */
  async getSummaryStatistics(query: ReexamQueryDto): Promise<any> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const params: any[] = [startDate, endDate];

      let queryStr = `
        SELECT 
          COUNT(DISTINCT fr.id) as total_followups,
          COUNT(DISTINCT CASE 
            WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ) THEN fr.id 
          END) as total_reexams,
          CASE WHEN COUNT(DISTINCT fr.id) > 0 THEN
            COUNT(DISTINCT CASE 
              WHEN EXISTS (
                SELECT 1 FROM orders o2
                WHERE o2.PatientID = o1.PatientID
                AND o2.CreateTime > fr.create_time
                AND o2.id != o1.id
              ) THEN fr.id 
            END) * 100.0 / COUNT(DISTINCT fr.id)
          ELSE 0 END as reexam_rate,
          AVG(CASE 
            WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ) THEN DATEDIFF((
              SELECT MIN(o2.CreateTime) FROM \`Order\` o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ), fr.create_time)
          END) as avg_days
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN orders o1 ON ft.order_id = o1.id
        WHERE DATE(fr.create_time) BETWEEN ? AND ?
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          queryStr += ` AND ft.staff_id IN (${staffIdArray.map(() => '?').join(',')})`;
          params.push(...staffIdArray);
        }
      }

      const result = await this.dataSource.query(queryStr, params);

      return {
        totalFollowups: parseInt(result[0]?.total_followups || '0', 10),
        totalReexams: parseInt(result[0]?.total_reexams || '0', 10),
        reexamRate: parseFloat((result[0]?.reexam_rate || 0).toFixed(2)),
        avgDaysToReexam: parseFloat((result[0]?.avg_days || 0).toFixed(1)),
      };
    } catch (error) {
      this.logger.error(
        `获取汇总数据失败: ${error.message}`,
        error.stack,
      );
      return {
        totalFollowups: 0,
        totalReexams: 0,
        reexamRate: 0,
        avgDaysToReexam: 0,
      };
    }
  }

  /**
   * 获取单个客服的复查数据
   */
  private async getStaffReexamData(
    staffId: number,
    staffName: string,
    startDate: string,
    endDate: string,
  ): Promise<ReexamData> {
    try {
      const params: any[] = [staffId, startDate, endDate];
      const queryStr = `
        SELECT 
          COUNT(DISTINCT fr.id) as total_followups,
          COUNT(DISTINCT CASE 
            WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ) THEN fr.id 
          END) as reexam_count,
          CASE WHEN COUNT(DISTINCT fr.id) > 0 THEN
            COUNT(DISTINCT CASE 
              WHEN EXISTS (
                SELECT 1 FROM orders o2
                WHERE o2.PatientID = o1.PatientID
                AND o2.CreateTime > fr.create_time
                AND o2.id != o1.id
              ) THEN fr.id 
            END) * 100.0 / COUNT(DISTINCT fr.id)
          ELSE 0 END as reexam_rate,
          AVG(CASE 
            WHEN EXISTS (
              SELECT 1 FROM orders o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ) THEN DATEDIFF((
              SELECT MIN(o2.CreateTime) FROM \`Order\` o2
              WHERE o2.PatientID = o1.PatientID
              AND o2.CreateTime > fr.create_time
              AND o2.id != o1.id
            ), fr.create_time)
          END) as avg_days
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN orders o1 ON ft.order_id = o1.id
        WHERE ft.staff_id = ?
        AND DATE(fr.create_time) BETWEEN ? AND ?
      `;

      const result = await this.dataSource.query(queryStr, params);

      return {
        staffId,
        staffName,
        totalFollowups: parseInt(result[0]?.total_followups || '0', 10),
        reexamCount: parseInt(result[0]?.reexam_count || '0', 10),
        reexamRate: parseFloat((result[0]?.reexam_rate || 0).toFixed(2)),
        avgDaysToReexam: parseFloat((result[0]?.avg_days || 0).toFixed(1)),
      };
    } catch (error) {
      this.logger.error(
        `获取客服 ${staffName} 复查数据失败: ${error.message}`,
        error.stack,
      );
      return {
        staffId,
        staffName,
        totalFollowups: 0,
        reexamCount: 0,
        reexamRate: 0,
        avgDaysToReexam: 0,
      };
    }
  }

  /**
   * 处理时间范围
   */
  private processTimeRange(query: ReexamQueryDto): {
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
      case 'yesterday':
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        startDate = formatLocalDate(yesterday);
        endDate = startDate;
        break;
      case 'thisWeek':
        const dayOfWeek = now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        startDate = formatLocalDate(monday);
        endDate = formatLocalDate(now);
        break;
      case 'lastWeek':
        const dayOfWeekLast = now.getDay();
        const lastMonday = new Date(now);
        lastMonday.setDate(
          now.getDate() - (dayOfWeekLast === 0 ? 6 : dayOfWeekLast - 1) - 7,
        );
        const lastSunday = new Date(lastMonday);
        lastSunday.setDate(lastMonday.getDate() + 6);
        startDate = formatLocalDate(lastMonday);
        endDate = formatLocalDate(lastSunday);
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
      case 'last7Days':
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 6);
        startDate = formatLocalDate(sevenDaysAgo);
        endDate = formatLocalDate(now);
        break;
      case 'last30Days':
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 29);
        startDate = formatLocalDate(thirtyDaysAgo);
        endDate = formatLocalDate(now);
        break;
      case 'last90Days':
        const ninetyDaysAgo = new Date(now);
        ninetyDaysAgo.setDate(now.getDate() - 89);
        startDate = formatLocalDate(ninetyDaysAgo);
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
      case 'lastQuarter':
        const lastQuarterMonth = now.getMonth() - 3;
        const lastQuarterYear = lastQuarterMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
        const lastQuarterStartMonth = lastQuarterMonth < 0 ? lastQuarterMonth + 12 : lastQuarterMonth;
        const quarterStart = Math.floor(lastQuarterStartMonth / 3) * 3;
        const firstDayOfLastQuarter = new Date(lastQuarterYear, quarterStart, 1);
        const lastDayOfLastQuarter = new Date(lastQuarterYear, quarterStart + 3, 0);
        startDate = formatLocalDate(firstDayOfLastQuarter);
        endDate = formatLocalDate(lastDayOfLastQuarter);
        break;
      case 'thisYear':
        const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
        startDate = formatLocalDate(firstDayOfYear);
        endDate = formatLocalDate(now);
        break;
      case 'lastYear':
        const firstDayOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
        const lastDayOfLastYear = new Date(now.getFullYear() - 1, 11, 31);
        startDate = formatLocalDate(firstDayOfLastYear);
        endDate = formatLocalDate(lastDayOfLastYear);
        break;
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
