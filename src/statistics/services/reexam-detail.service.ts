import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ReexamDetailQueryDto } from '../dto/reexam-detail-query.dto';
import {
  ReexamDetailData,
  PagedResult,
} from '../interfaces/reexam-detail-data.interface';

/**
 * 复查情况明细服务
 * 提供按客服查看复查明细的功能
 */
@Injectable()
export class ReexamDetailService {
  private readonly logger = new Logger(ReexamDetailService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取复查情况明细数据（分页）
   */
  async getReexamDetails(
    query: ReexamDetailQueryDto,
  ): Promise<PagedResult<ReexamDetailData>> {
    this.logger.log(`获取复查明细数据: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      const page = parseInt(query.page || '1', 10);
      const pageSize = parseInt(query.pageSize || '20', 10);
      const offset = (page - 1) * pageSize;

      // 构建WHERE条件
      const conditions = [];
      const params: any[] = [];

      conditions.push('DATE(fr.create_time) BETWEEN ? AND ?');
      params.push(startDate, endDate);

      if (query.staffId) {
        conditions.push('ft.staff_id = ?');
        params.push(query.staffId);
      } else if (query.staffIds) {
        const staffIdArray = query.staffIds
          .split(',')
          .filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          conditions.push(
            `ft.staff_id IN (${staffIdArray.map(() => '?').join(',')})`,
          );
          params.push(...staffIdArray);
        }
      }

      const whereClause = conditions.join(' AND ');

      // 查询总数 - 只统计有复查订单的记录
      const countQuery = `
        SELECT COUNT(DISTINCT fr.id) as total
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        INNER JOIN Customer c ON ft.customer_id = c.id
        LEFT JOIN orders o1 ON ft.order_id = o1.ID
        WHERE ${whereClause}
        AND EXISTS (
          SELECT 1 FROM orders o2
          WHERE o2.Customer_ID = c.id
          AND o2.Order_Time > fr.create_time
          AND o2.ID != IFNULL(o1.ID, 0)
        )
      `;

      const countResult = await this.dataSource.query(countQuery, params);
      const total = parseInt(countResult[0]?.total || '0', 10);

      // 查询明细数据 - 只查询有复查订单的记录，大幅简化查询
      const dataQuery = `
        SELECT 
          fr.id as followup_id,
          ft.staff_id,
          U.Name as staff_name,
          c.id as customer_id,
          c.name as customer_name,
          (SELECT cp.Phone FROM Customer_Phone cp WHERE cp.Customer_ID = c.id AND cp.is_primary = 1 LIMIT 1) as customer_phone,
          DATE(fr.create_time) as followup_date,
          fr.content as followup_content,
          fr.customer_cooperation,
          ftd.name as task_type,
          ft.notes as task_description,
          o1.ID as order_id,
          olast.ID as last_order_id,
          olast.Order_Time as last_order_datetime,
          DATE(olast.Order_Time) as last_order_date,
          olast.Charge as last_order_amount,
          CONCAT_WS(' - ', 
            olast.Check_Group_Name, 
            olast.Order_Type,
            COALESCE(NULLIF(olast.bizType, ''), NULLIF(olast.subBizType, '')),
            NULLIF(olast.pkg_name, '')
          ) as last_order_items,
          DATEDIFF(fr.create_time, olast.Order_Time) as days_since_last_order,
          o2.ID as reexam_order_id,
          o2.Order_Time as reexam_order_datetime,
          DATE(o2.Order_Time) as reexam_order_date,
          o2.Charge as reexam_order_amount,
          CONCAT_WS(' - ', 
            o2.Check_Group_Name, 
            o2.Order_Type,
            COALESCE(NULLIF(o2.bizType, ''), NULLIF(o2.subBizType, '')),
            NULLIF(o2.pkg_name, '')
          ) as reexam_order_items,
          fr.create_time as followup_datetime,
          DATEDIFF(o2.Order_Time, fr.create_time) as days_since_followup
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        INNER JOIN User U ON ft.staff_id = U.ID
        INNER JOIN Customer c ON ft.customer_id = c.id
        LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
        LEFT JOIN orders o1 ON ft.order_id = o1.ID
        -- 获取随访前最近的一次订单
        LEFT JOIN orders olast ON olast.Customer_ID = c.id 
          AND olast.Order_Time < fr.create_time
          AND olast.Order_Time = (
            SELECT MAX(ox.Order_Time) 
            FROM orders ox 
            WHERE ox.Customer_ID = c.id 
            AND ox.Order_Time < fr.create_time
          )
        -- 获取随访后第一次订单
        INNER JOIN orders o2 ON o2.Customer_ID = c.id 
          AND o2.Order_Time > fr.create_time 
          AND o2.ID != IFNULL(o1.ID, 0)
          AND o2.Order_Time = (
            SELECT MIN(o3.Order_Time) 
            FROM orders o3 
            WHERE o3.Customer_ID = c.id 
            AND o3.Order_Time > fr.create_time 
            AND o3.ID != IFNULL(o1.ID, 0)
          )
        WHERE ${whereClause}
        ORDER BY fr.create_time DESC, fr.id DESC
        LIMIT ? OFFSET ?
      `;

      const dataResult = await this.dataSource.query(dataQuery, [
        ...params,
        pageSize,
        offset,
      ]);

      const data: ReexamDetailData[] = dataResult.map((row: any) => ({
        id: parseInt(row.followup_id, 10),
        staffName: row.staff_name,
        customerName: row.customer_name,
        customerPhone: row.customer_phone || '--',
        followupDate: row.followup_date,
        followupContent: row.followup_content || '--',
        taskType: row.task_type || '--',
        taskDescription: row.task_description || '--',
        customerCooperation: row.customer_cooperation ? parseInt(row.customer_cooperation, 10) : 0,
        hasReexam: true, // 只查询有复查的记录
        reexamDate: row.reexam_order_date, // 直接使用复查订单日期
        daysSinceFollowup: row.days_since_followup ? parseInt(row.days_since_followup, 10) : 0,
        orderId: row.order_id ? parseInt(row.order_id, 10) : 0,
        customerId: parseInt(row.customer_id, 10),
        // 随访前最近订单信息
        lastOrderId: row.last_order_id ? parseInt(row.last_order_id, 10) : 0,
        lastOrderDate: row.last_order_date,
        lastOrderDatetime: row.last_order_datetime,
        lastOrderAmount: row.last_order_amount ? parseFloat(row.last_order_amount) : 0,
        lastOrderItems: row.last_order_items || '--',
        daysSinceLastOrder: row.days_since_last_order ? parseInt(row.days_since_last_order, 10) : 0,
        // 新订单信息（肯定存在）
        reexamOrderId: parseInt(row.reexam_order_id, 10),
        reexamOrderDate: row.reexam_order_date,
        reexamOrderDatetime: row.reexam_order_datetime,
        reexamOrderAmount: parseFloat(row.reexam_order_amount || '0'),
        reexamOrderItems: row.reexam_order_items || '--',
        // 随访完整时间
        followupDatetime: row.followup_datetime,
        // 收入统计
        revenueAfterFollowup: parseFloat(row.reexam_order_amount || '0'),
      }));

      return {
        data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    } catch (error) {
      this.logger.error(`获取复查明细数据失败: ${error.message}`, error.stack);
      return {
        data: [],
        total: 0,
        page: 1,
        pageSize: 20,
        totalPages: 0,
      };
    }
  }

  /**
   * 处理时间范围
   */
  private processTimeRange(query: ReexamDetailQueryDto): {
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
        const lastQuarterYear =
          lastQuarterMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
        const lastQuarterStartMonth =
          lastQuarterMonth < 0 ? lastQuarterMonth + 12 : lastQuarterMonth;
        const quarterStart = Math.floor(lastQuarterStartMonth / 3) * 3;
        const firstDayOfLastQuarter = new Date(lastQuarterYear, quarterStart, 1);
        const lastDayOfLastQuarter = new Date(
          lastQuarterYear,
          quarterStart + 3,
          0,
        );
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
}
