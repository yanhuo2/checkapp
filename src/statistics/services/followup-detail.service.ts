import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { FollowupDetailQueryDto } from '../dto/followup-detail-query.dto';
import {
  FollowupDetailData,
  PagedResult,
} from '../interfaces/followup-detail-data.interface';
import moment from 'moment';

/**
 * 随访统计明细服务
 */
@Injectable()
export class FollowupDetailService {
  private readonly logger = new Logger(FollowupDetailService.name);

  constructor(private readonly dataSource: DataSource) {}

  /**
   * 获取任务类型列表
   */
  async getTaskTypes(): Promise<Array<{ id: number; name: string }>> {
    try {
      const queryStr = `
        SELECT id, name
        FROM Followup_Task_Dict
        WHERE is_active = 1
        ORDER BY sort_order ASC, id ASC
      `;
      const result = await this.dataSource.query(queryStr);
      return result.map((row: any) => ({
        id: parseInt(row.id, 10),
        name: row.name,
      }));
    } catch (error) {
      this.logger.error(`获取任务类型列表失败: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * 获取随访明细数据
   */
  async getFollowupDetails(
    query: FollowupDetailQueryDto,
  ): Promise<PagedResult<FollowupDetailData>> {
    try {
      const { timeRange, startDate, endDate, staffIds, taskTypeIds, page, pageSize, sortBy, sortOrder, hasRecording } = query;

      const pageNum = parseInt(page || '1', 10);
      const pageSizeNum = parseInt(pageSize || '20', 10);
      const offset = (pageNum - 1) * pageSizeNum;

      // 计算日期范围
      const { start, end } = this.calculateDateRange(
        timeRange,
        startDate,
        endDate,
      );

      // 构建查询条件
      const conditions: string[] = ['1=1'];
      const params: any[] = [];

      // 日期条件
      if (start) {
        conditions.push('fr.create_time >= ?');
        params.push(`${start} 00:00:00`);
      }
      if (end) {
        conditions.push('fr.create_time <= ?');
        params.push(`${end} 23:59:59`);
      }

      // 客服条件
      if (staffIds && staffIds.trim()) {
        const ids = staffIds.split(',').map((id) => id.trim());
        conditions.push(`ft.staff_id IN (${ids.map(() => '?').join(',')})`);
        params.push(...ids);
      }

      // 任务类型条件
      if (taskTypeIds && taskTypeIds.trim()) {
        const ids = taskTypeIds.split(',').map((id) => id.trim());
        conditions.push(`ft.dict_id IN (${ids.map(() => '?').join(',')})`);
        params.push(...ids);
      }

      const whereClause = conditions.join(' AND ');
      const orderByClause = this.buildOrderByClause({ sortBy, sortOrder });
      const recordingFilters = this.buildRecordingFilters({ hasRecording });

      // 查询总数 - 包括记录和已完成未提交记录的任务
      const countQuery = `
        SELECT COUNT(*) as total
        FROM (
          SELECT fr.id
          FROM Followup_Record fr
          INNER JOIN Followup_Task ft ON fr.task_id = ft.id
          LEFT JOIN (
            SELECT session_id, MAX(record_url) as record_url, MAX(duration) as duration
            FROM Tel_Record
            WHERE end_status = 1
            GROUP BY session_id
          ) tr ON fr.session_id = tr.session_id
          WHERE ${whereClause}
          ${recordingFilters.forRecord}
          
          UNION ALL
          
          SELECT ft.id
          FROM Followup_Task ft
          WHERE ft.status = 'completed'
          AND NOT EXISTS (SELECT 1 FROM Followup_Record fr WHERE fr.task_id = ft.id)
          AND ${whereClause.replace(/fr\.create_time/g, 'ft.startDateTime')}
          ${recordingFilters.forTask}
        ) combined
      `;

      const countResult = await this.dataSource.query(countQuery, [
        ...params,
        ...params,
      ]);
      const total = parseInt(countResult[0]?.total || '0', 10);

      // 查询明细数据
      const dataQuery = `
        SELECT 
          record_id,
          staff_id,
          staff_name,
          customer_id,
          customer_name,
          customer_gender,
          customer_phone,
          contact_result,
          customer_cooperation,
          order_amount,
          followup_content,
          recording_url,
          call_duration,
          transcription,
          uploaded_images,
          complete_time,
          task_type,
          task_status,
          task_start_time,
          task_end_time,
          task_description,
          task_id
        FROM (
          -- 有随访记录的数据
          SELECT 
            fr.id as record_id,
            ft.staff_id,
            U.Name as staff_name,
            c.id as customer_id,
            c.name as customer_name,
            c.gender as customer_gender,
            IFNULL(tr.callee, '--') as customer_phone,
            fr.contact_result,
            IFNULL(fr.customer_cooperation, 0) as customer_cooperation,
            IFNULL(o.Charge, 0) as order_amount,
            fr.content as followup_content,
            IFNULL(tr.record_url, '') as recording_url,
            IFNULL(tr.duration, 0) as call_duration,
            IFNULL(tr.transcription, '') as transcription,
            IFNULL(frf.uploaded_images, 0) as uploaded_images,
            fr.create_time as complete_time,
            ftd.name as task_type,
            ft.status as task_status,
            ft.startDateTime as task_start_time,
            ft.endDateTime as task_end_time,
            ft.notes as task_description,
            ft.id as task_id
          FROM Followup_Record fr
          INNER JOIN Followup_Task ft ON fr.task_id = ft.id
          INNER JOIN User U ON ft.staff_id = U.ID
          INNER JOIN Customer c ON ft.customer_id = c.id
          LEFT JOIN Customer_Phone cp ON cp.Customer_ID = c.id AND cp.is_primary = 1
          LEFT JOIN orders o ON ft.order_id = o.ID
          LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
          LEFT JOIN (
            SELECT
              session_id,
              MAX(record_url) as record_url,
              MAX(duration) as duration,
              MAX(transcription) as transcription,
              MAX(callee) as callee
            FROM Tel_Record
            WHERE end_status = 1
            GROUP BY session_id
          ) tr ON fr.session_id = tr.session_id
          LEFT JOIN (
            SELECT record_id, COUNT(*) as uploaded_images
            FROM followup_record_file
            GROUP BY record_id
          ) frf ON frf.record_id = fr.id
          WHERE ${whereClause}
          ${recordingFilters.forRecord}
          
          UNION ALL
          
          -- 已完成但未提交记录的任务
          SELECT 
            ft.id as record_id,
            ft.staff_id,
            U.Name as staff_name,
            c.id as customer_id,
            c.name as customer_name,
            c.gender as customer_gender,
            IFNULL(cp.Phone, '--') as customer_phone,
            '已完成但未提交记录' as contact_result,
            0 as customer_cooperation,
            IFNULL(o.Charge, 0) as order_amount,
            '无随访记录' as followup_content,
            '' as recording_url,
            0 as call_duration,
            '' as transcription,
            0 as uploaded_images,
            ft.update_time as complete_time,
            ftd.name as task_type,
            ft.status as task_status,
            ft.startDateTime as task_start_time,
            ft.endDateTime as task_end_time,
            ft.notes as task_description,
            ft.id as task_id
          FROM Followup_Task ft
          INNER JOIN User U ON ft.staff_id = U.ID
          INNER JOIN Customer c ON ft.customer_id = c.id
          LEFT JOIN Customer_Phone cp ON cp.Customer_ID = c.id AND cp.is_primary = 1
          LEFT JOIN orders o ON ft.order_id = o.ID
          LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
          WHERE ft.status = 'completed'
          AND NOT EXISTS (SELECT 1 FROM Followup_Record fr WHERE fr.task_id = ft.id)
          AND ${whereClause.replace(/fr\.create_time/g, 'ft.startDateTime')}
          ${recordingFilters.forTask}
        ) combined
        ORDER BY ${orderByClause}
        LIMIT ? OFFSET ?
      `;

      const dataResult = await this.dataSource.query(dataQuery, [
        ...params,
        ...params,
        pageSizeNum,
        offset,
      ]);

      const data: FollowupDetailData[] = dataResult.map((row: any) => ({
        recordId: parseInt(row.record_id, 10),
        staffName: row.staff_name,
        customerName: row.customer_name,
        customerGender: row.customer_gender || '--',
        customerPhone: row.customer_phone || '--',
        contactResult: row.contact_result || '--',
        customerCooperation: parseInt(row.customer_cooperation, 10) || 0,
        orderAmount: parseFloat(row.order_amount || '0') || 0,
        followupContent: row.followup_content || '--',
        recordingUrl: row.recording_url || '',
        callDuration: parseInt(row.call_duration, 10) || 0,
        transcription: row.transcription || '',
        uploadedImagesCount: parseInt(row.uploaded_images || '0', 10) || 0,
        completeTime: row.complete_time,
        taskType: row.task_type || '--',
        taskStatus: row.task_status || '--',
        taskStartTime: row.task_start_time,
        taskEndTime: row.task_end_time,
        taskDescription: row.task_description || '--',
        customerId: parseInt(row.customer_id, 10),
        taskId: parseInt(row.task_id, 10),
      }));

      const totalPages = Math.ceil(total / pageSizeNum);

      return {
        data,
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages,
      };
    } catch (error) {
      this.logger.error(
        `获取随访明细数据失败: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 构建排序子句（白名单）
   */
  private buildOrderByClause(input: {
    sortBy?: string;
    sortOrder?: string;
  }): string {
    const sortBy = (input.sortBy || '').trim();
    const sortOrder = (input.sortOrder || '').trim().toLowerCase();
    const direction = sortOrder === 'asc' ? 'ASC' : 'DESC';
    if (sortBy === 'callDuration') {
      return `call_duration ${direction}, complete_time DESC, record_id DESC`;
    }
    return 'complete_time DESC, record_id DESC';
  }

  /**
   * 构建录音筛选子句（白名单）
   * - 仅对「有随访记录」部分有效；「已完成未提交」任务默认无录音
   */
  private buildRecordingFilters(input: { hasRecording?: string }): {
    forRecord: string;
    forTask: string;
  } {
    const hasRecording = (input.hasRecording || '').trim();
    if (hasRecording === '1') {
      return {
        forRecord: " AND tr.record_url IS NOT NULL AND tr.record_url != '' AND tr.duration > 0",
        forTask: ' AND 1=0',
      };
    }
    if (hasRecording === '0') {
      return {
        forRecord: " AND (tr.record_url IS NULL OR tr.record_url = '' OR tr.duration = 0)",
        forTask: '',
      };
    }
    return { forRecord: '', forTask: '' };
  }

  /**
   * 计算日期范围
   */
  private calculateDateRange(
    timeRange?: string,
    startDate?: string,
    endDate?: string,
  ): { start: string; end: string } {
    const now = moment();

    if (timeRange === 'custom' && startDate && endDate) {
      return { start: startDate, end: endDate };
    }

    let start: moment.Moment;
    let end: moment.Moment;

    switch (timeRange) {
      case 'today':
        start = now.clone().startOf('day');
        end = now.clone().endOf('day');
        break;
      case 'yesterday':
        start = now.clone().subtract(1, 'days').startOf('day');
        end = now.clone().subtract(1, 'days').endOf('day');
        break;
      case 'last7Days':
        start = now.clone().subtract(6, 'days').startOf('day');
        end = now.clone().endOf('day');
        break;
      case 'last30Days':
        start = now.clone().subtract(29, 'days').startOf('day');
        end = now.clone().endOf('day');
        break;
      case 'last90Days':
        start = now.clone().subtract(89, 'days').startOf('day');
        end = now.clone().endOf('day');
        break;
      case 'thisWeek':
        start = now.clone().startOf('week');
        end = now.clone().endOf('week');
        break;
      case 'lastWeek':
        start = now.clone().subtract(1, 'weeks').startOf('week');
        end = now.clone().subtract(1, 'weeks').endOf('week');
        break;
      case 'thisMonth':
        start = now.clone().startOf('month');
        end = now.clone().endOf('month');
        break;
      case 'lastMonth':
        start = now.clone().subtract(1, 'months').startOf('month');
        end = now.clone().subtract(1, 'months').endOf('month');
        break;
      case 'thisQuarter':
        start = now.clone().startOf('quarter');
        end = now.clone().endOf('quarter');
        break;
      case 'lastQuarter':
        start = now.clone().subtract(1, 'quarters').startOf('quarter');
        end = now.clone().subtract(1, 'quarters').endOf('quarter');
        break;
      case 'thisYear':
        start = now.clone().startOf('year');
        end = now.clone().endOf('year');
        break;
      case 'lastYear':
        start = now.clone().subtract(1, 'years').startOf('year');
        end = now.clone().subtract(1, 'years').endOf('year');
        break;
      default:
        // 默认本月
        start = now.clone().startOf('month');
        end = now.clone().endOf('month');
    }

    return {
      start: start.format('YYYY-MM-DD'),
      end: end.format('YYYY-MM-DD'),
    };
  }

  /**
   * 获取客服列表
   */
  async getStaffList(): Promise<Array<{ id: number; name: string }>> {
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
