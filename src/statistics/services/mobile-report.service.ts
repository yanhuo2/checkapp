import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface MobileDateRangeDto {
  readonly startDate?: string;
  readonly endDate?: string;
  readonly timeRange?: string;
}

export interface MobileFollowupSummary {
  readonly totalTasks: number;
  readonly completedTasks: number;
  readonly completionRate: number;
  readonly byTaskType: Array<{
    readonly dictId: number;
    readonly dictName: string;
    readonly taskCount: number;
    readonly completedCount: number;
    readonly completionRate: number;
  }>;
}

export interface MobileTelRecordSummary {
  readonly totalCalls: number;
  readonly connectedCalls: number;
  readonly noAnswerCalls: number;
  readonly busyCalls: number;
  readonly failedCalls: number;
  readonly connectionRate: number;
  readonly avgCallDuration: number;
}

/**
 * 移动端报表服务
 * 说明：提供移动端两张报表的基础统计数据
 */
@Injectable()
export class MobileReportService {
  private readonly logger = new Logger(MobileReportService.name);

  constructor(private readonly dataSource: DataSource) {}

  async getMobileFollowupSummary(dto: MobileDateRangeDto): Promise<MobileFollowupSummary> {
    const { startDate, endDate } = this.resolveDateRange(dto);
    try {
      const summarySql = `
        SELECT
          COUNT(DISTINCT t.id) as total_tasks,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks
        FROM Followup_Task t
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
      `;
      const [summaryRow] = await this.dataSource.query(summarySql, [startDate, endDate]);
      const totalTasks = Number(summaryRow?.total_tasks) || 0;
      const completedTasks = Number(summaryRow?.completed_tasks) || 0;
      const completionRate = totalTasks > 0 ? Number(((completedTasks / totalTasks) * 100).toFixed(2)) : 0;
      const byTypeSql = `
        SELECT
          ftd.id as dict_id,
          ftd.name as dict_name,
          COUNT(DISTINCT t.id) as task_count,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count
        FROM Followup_Task t
        INNER JOIN Followup_Task_Dict ftd ON t.dict_id = ftd.id
        WHERE DATE(t.startDateTime) BETWEEN ? AND ?
        GROUP BY ftd.id, ftd.name
        ORDER BY task_count DESC, ftd.sort_order, ftd.id
      `;
      const byTypeRows = await this.dataSource.query(byTypeSql, [startDate, endDate]);
      const byTaskType = (byTypeRows || []).map((row: any) => {
        const taskCount = Number(row.task_count) || 0;
        const completedCount = Number(row.completed_count) || 0;
        return {
          dictId: Number(row.dict_id) || 0,
          dictName: row.dict_name || '--',
          taskCount,
          completedCount,
          completionRate: taskCount > 0 ? Number(((completedCount / taskCount) * 100).toFixed(2)) : 0,
        };
      });
      return { totalTasks, completedTasks, completionRate, byTaskType };
    } catch (error) {
      this.logger.error(`获取移动端随访统计失败: ${error.message}`, error.stack);
      return { totalTasks: 0, completedTasks: 0, completionRate: 0, byTaskType: [] };
    }
  }

  async getMobileTelRecordSummary(dto: MobileDateRangeDto): Promise<MobileTelRecordSummary> {
    const { startDate, endDate } = this.resolveDateRange(dto);
    try {
      const sql = `
        SELECT
          COUNT(DISTINCT tr.id) as total_calls,
          SUM(CASE WHEN tr.end_status = 1 THEN 1 ELSE 0 END) as connected_calls,
          SUM(CASE WHEN tr.end_status = 202 THEN 1 ELSE 0 END) as no_answer_calls,
          SUM(CASE WHEN tr.end_status = 206 THEN 1 ELSE 0 END) as busy_calls,
          SUM(CASE WHEN tr.end_status NOT IN (1, 202, 206) THEN 1 ELSE 0 END) as failed_calls,
          AVG(CASE WHEN tr.end_status = 1 THEN tr.duration ELSE NULL END) as avg_call_duration
        FROM Tel_Record tr
        WHERE DATE(FROM_UNIXTIME(tr.time)) BETWEEN ? AND ?
      `;
      const [row] = await this.dataSource.query(sql, [startDate, endDate]);
      const totalCalls = Number(row?.total_calls) || 0;
      const connectedCalls = Number(row?.connected_calls) || 0;
      const noAnswerCalls = Number(row?.no_answer_calls) || 0;
      const busyCalls = Number(row?.busy_calls) || 0;
      const failedCalls = Number(row?.failed_calls) || 0;
      const avgCallDuration = Number(row?.avg_call_duration) ? Math.round(Number(row.avg_call_duration)) : 0;
      const connectionRate = totalCalls > 0 ? Number(((connectedCalls / totalCalls) * 100).toFixed(2)) : 0;
      return {
        totalCalls,
        connectedCalls,
        noAnswerCalls,
        busyCalls,
        failedCalls,
        connectionRate,
        avgCallDuration,
      };
    } catch (error) {
      this.logger.error(`获取移动端电话记录统计失败: ${error.message}`, error.stack);
      return {
        totalCalls: 0,
        connectedCalls: 0,
        noAnswerCalls: 0,
        busyCalls: 0,
        failedCalls: 0,
        connectionRate: 0,
        avgCallDuration: 0,
      };
    }
  }

  private resolveDateRange(dto: MobileDateRangeDto): { startDate: string; endDate: string } {
    if (dto.startDate && dto.endDate) {
      return { startDate: dto.startDate, endDate: dto.endDate };
    }
    const now = new Date();
    const formatLocalDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    if (dto.timeRange === 'lastYear') {
      return {
        startDate: formatLocalDate(new Date(now.getFullYear() - 1, 0, 1)),
        endDate: formatLocalDate(new Date(now.getFullYear() - 1, 11, 31)),
      };
    }
    if (dto.timeRange === 'thisYear') {
      return {
        startDate: formatLocalDate(new Date(now.getFullYear(), 0, 1)),
        endDate: formatLocalDate(now),
      };
    }
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    return { startDate: formatLocalDate(sevenDaysAgo), endDate: formatLocalDate(now) };
  }
}

