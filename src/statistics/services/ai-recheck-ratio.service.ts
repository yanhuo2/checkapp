import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AiRecheckRatioQueryDto } from '../dto/ai-recheck-ratio-query.dto';
import {
  AiRecheckRatioDetailData,
  AiRecheckRatioDetailResult,
  AiRecheckRatioSummaryData,
} from '../interfaces/ai-recheck-ratio-data.interface';

@Injectable()
export class AiRecheckRatioService {
  private readonly logger = new Logger(AiRecheckRatioService.name);

  constructor(private readonly dataSource: DataSource) {}

  async getSummary(query: AiRecheckRatioQueryDto): Promise<AiRecheckRatioSummaryData> {
    const { startDate, endDate } = this.processTimeRange(query);
    const sql = `
      WITH order_ratios AS (
          SELECT
              o.ID AS order_id,
              COUNT(DISTINCT os.SummaryID) AS summary_count,
              COUNT(DISTINCT sr.ID) AS total_recheck_count,
              COUNT(DISTINCT CASE WHEN sr.data_source = 'AiGenerated' THEN sr.ID END) AS ai_recheck_count,
              COUNT(DISTINCT CASE WHEN sr.data_source <> 'AiGenerated' OR sr.data_source IS NULL THEN sr.ID END) AS manual_recheck_count,
              CASE
                  WHEN COUNT(DISTINCT sr.ID) = 0 THEN NULL
                  ELSE COUNT(DISTINCT CASE WHEN sr.data_source = 'AiGenerated' THEN sr.ID END) / COUNT(DISTINCT sr.ID)
              END AS ai_ratio,
              CASE
                  WHEN COUNT(DISTINCT sr.ID) = 0 THEN NULL
                  ELSE COUNT(DISTINCT CASE WHEN sr.data_source <> 'AiGenerated' OR sr.data_source IS NULL THEN sr.ID END) / COUNT(DISTINCT sr.ID)
              END AS manual_ratio
          FROM orders o
          LEFT JOIN order_summary os
              ON os.OrderID = o.ID
          LEFT JOIN summary_recheck sr
              ON sr.summary_id = os.SummaryID
          WHERE o.Order_Time >= ?
            AND o.Order_Time < DATE_ADD(?, INTERVAL 1 DAY)
          GROUP BY o.ID
          HAVING COUNT(DISTINCT os.SummaryID) > 0
             AND COUNT(DISTINCT sr.ID) > 0
      )
      SELECT
          ROUND(AVG(ai_ratio), 4) AS avg_ai_ratio_per_order,
          ROUND(AVG(manual_ratio), 4) AS avg_manual_ratio_per_order,
          ROUND(SUM(ai_recheck_count) / NULLIF(SUM(total_recheck_count), 0), 4) AS overall_ai_ratio,
          ROUND(SUM(manual_recheck_count) / NULLIF(SUM(total_recheck_count), 0), 4) AS overall_manual_ratio,
          SUM(summary_count) AS total_summary_count,
          SUM(ai_recheck_count) AS total_ai_recheck_count,
          SUM(manual_recheck_count) AS total_manual_recheck_count,
          SUM(total_recheck_count) AS total_recheck_count
      FROM order_ratios
    `;

    try {
      const result = await this.dataSource.query(sql, [startDate, endDate]);
      const row = result[0] || {};
      return {
        avgAiRatioPerOrder: this.toFloat(row.avg_ai_ratio_per_order),
        avgManualRatioPerOrder: this.toFloat(row.avg_manual_ratio_per_order),
        overallAiRatio: this.toFloat(row.overall_ai_ratio),
        overallManualRatio: this.toFloat(row.overall_manual_ratio),
        totalSummaryCount: this.toInt(row.total_summary_count),
        totalAiRecheckCount: this.toInt(row.total_ai_recheck_count),
        totalManualRecheckCount: this.toInt(row.total_manual_recheck_count),
        totalRecheckCount: this.toInt(row.total_recheck_count),
      };
    } catch (error) {
      this.logger.error(`获取AI复查占比汇总失败: ${error.message}`, error.stack);
      throw new BadRequestException(`获取AI复查占比汇总失败: ${error.message}`);
    }
  }

  async getDetail(query: AiRecheckRatioQueryDto): Promise<AiRecheckRatioDetailResult> {
    const { startDate, endDate } = this.processTimeRange(query);
    const { page, pageSize, offset } = this.processPagination(query);
    const sql = `
      WITH order_ratios AS (
          SELECT
              o.ID AS order_id,
              o.Order_Code AS order_code,
              o.Customer_ID AS customer_id,
              c.name AS customer_name,
              o.Order_Time AS order_time,
              COUNT(DISTINCT os.SummaryID) AS summary_count,
              COUNT(DISTINCT sr.ID) AS total_recheck_count,
              COUNT(DISTINCT CASE WHEN sr.data_source = 'AiGenerated' THEN sr.ID END) AS ai_recheck_count,
              COUNT(DISTINCT CASE WHEN sr.data_source <> 'AiGenerated' OR sr.data_source IS NULL THEN sr.ID END) AS manual_recheck_count,
              CASE
                  WHEN COUNT(DISTINCT sr.ID) = 0 THEN NULL
                  ELSE ROUND(COUNT(DISTINCT CASE WHEN sr.data_source = 'AiGenerated' THEN sr.ID END) / COUNT(DISTINCT sr.ID), 4)
              END AS ai_ratio,
              CASE
                  WHEN COUNT(DISTINCT sr.ID) = 0 THEN NULL
                  ELSE ROUND(COUNT(DISTINCT CASE WHEN sr.data_source <> 'AiGenerated' OR sr.data_source IS NULL THEN sr.ID END) / COUNT(DISTINCT sr.ID), 4)
              END AS manual_ratio
          FROM orders o
          LEFT JOIN customer c
              ON c.ID = o.Customer_ID
          LEFT JOIN order_summary os
              ON os.OrderID = o.ID
          LEFT JOIN summary_recheck sr
              ON sr.summary_id = os.SummaryID
          WHERE o.Order_Time >= ?
            AND o.Order_Time < DATE_ADD(?, INTERVAL 1 DAY)
          GROUP BY o.ID, o.Order_Code, o.Customer_ID, c.name, o.Order_Time
          HAVING COUNT(DISTINCT os.SummaryID) > 0
             AND COUNT(DISTINCT sr.ID) > 0
      )
      SELECT
          order_id,
          order_code,
          customer_id,
          customer_name,
          order_time,
          summary_count,
          total_recheck_count,
          ai_recheck_count,
          manual_recheck_count,
          ai_ratio,
          manual_ratio
      FROM order_ratios
      ORDER BY order_time DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM (
          SELECT
              o.ID AS order_id
          FROM orders o
          LEFT JOIN customer c
              ON c.ID = o.Customer_ID
          LEFT JOIN order_summary os
              ON os.OrderID = o.ID
          LEFT JOIN summary_recheck sr
              ON sr.summary_id = os.SummaryID
          WHERE o.Order_Time >= ?
            AND o.Order_Time < DATE_ADD(?, INTERVAL 1 DAY)
          GROUP BY o.ID, o.Order_Code, o.Customer_ID, c.name, o.Order_Time
          HAVING COUNT(DISTINCT os.SummaryID) > 0
             AND COUNT(DISTINCT sr.ID) > 0
      ) counted_orders
    `;

    try {
      const [result, countResult] = await Promise.all([
        this.dataSource.query(sql, [startDate, endDate, pageSize, offset]),
        this.dataSource.query(countSql, [startDate, endDate]),
      ]);

      const list = result.map((row: any) => ({
        orderId: this.toInt(row.order_id),
        orderCode: row.order_code || '',
        customerId: this.toInt(row.customer_id),
        customerName: row.customer_name || '',
        orderTime: row.order_time || '',
        summaryCount: this.toInt(row.summary_count),
        totalRecheckCount: this.toInt(row.total_recheck_count),
        aiRecheckCount: this.toInt(row.ai_recheck_count),
        manualRecheckCount: this.toInt(row.manual_recheck_count),
        aiRatio: this.toNullableFloat(row.ai_ratio),
        manualRatio: this.toNullableFloat(row.manual_ratio),
      }));

      const total = this.toInt(countResult[0]?.total);

      return {
        list,
        pagination: {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize) || 1,
        },
      };
    } catch (error) {
      this.logger.error(`获取AI复查占比明细失败: ${error.message}`, error.stack);
      throw new BadRequestException(`获取AI复查占比明细失败: ${error.message}`);
    }
  }

  private processTimeRange(query: AiRecheckRatioQueryDto): { startDate: string; endDate: string } {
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
      case 'thisWeek': {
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
        lastMonday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) - 7);
        const lastSunday = new Date(lastMonday);
        lastSunday.setDate(lastMonday.getDate() + 6);
        startDate = formatLocalDate(lastMonday);
        endDate = formatLocalDate(lastSunday);
        break;
      }
      case 'lastMonth': {
        const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
        startDate = formatLocalDate(firstDay);
        endDate = formatLocalDate(lastDay);
        break;
      }
      case 'last7Days': {
        const begin = new Date(now);
        begin.setDate(now.getDate() - 6);
        startDate = formatLocalDate(begin);
        endDate = formatLocalDate(now);
        break;
      }
      case 'last30Days': {
        const begin = new Date(now);
        begin.setDate(now.getDate() - 29);
        startDate = formatLocalDate(begin);
        endDate = formatLocalDate(now);
        break;
      }
      case 'last90Days': {
        const begin = new Date(now);
        begin.setDate(now.getDate() - 89);
        startDate = formatLocalDate(begin);
        endDate = formatLocalDate(now);
        break;
      }
      case 'thisQuarter': {
        const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
        startDate = formatLocalDate(new Date(now.getFullYear(), quarterStartMonth, 1));
        endDate = formatLocalDate(now);
        break;
      }
      case 'lastQuarter': {
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const year = currentQuarter === 0 ? now.getFullYear() - 1 : now.getFullYear();
        const quarterStartMonth = currentQuarter === 0 ? 9 : (currentQuarter - 1) * 3;
        startDate = formatLocalDate(new Date(year, quarterStartMonth, 1));
        endDate = formatLocalDate(new Date(year, quarterStartMonth + 3, 0));
        break;
      }
      case 'thisYear':
        startDate = formatLocalDate(new Date(now.getFullYear(), 0, 1));
        endDate = formatLocalDate(now);
        break;
      case 'lastYear':
        startDate = formatLocalDate(new Date(now.getFullYear() - 1, 0, 1));
        endDate = formatLocalDate(new Date(now.getFullYear() - 1, 11, 31));
        break;
      case 'custom':
        throw new BadRequestException('自定义时间范围缺少开始或结束日期');
      case 'thisMonth':
      default:
        startDate = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
        endDate = formatLocalDate(now);
        break;
    }

    return { startDate, endDate };
  }

  private processPagination(query: AiRecheckRatioQueryDto): { page: number; pageSize: number; offset: number } {
    const page = Math.max(this.toInt(query.page) || 1, 1);
    const pageSize = Math.min(Math.max(this.toInt(query.pageSize) || 20, 1), 100);

    return {
      page,
      pageSize,
      offset: (page - 1) * pageSize,
    };
  }

  private toInt(value: unknown): number {
    return parseInt(String(value ?? '0'), 10) || 0;
  }

  private toFloat(value: unknown): number {
    return parseFloat(String(value ?? '0')) || 0;
  }

  private toNullableFloat(value: unknown): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = parseFloat(String(value));
    return Number.isNaN(parsed) ? null : parsed;
  }
}
