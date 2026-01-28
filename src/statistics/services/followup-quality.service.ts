import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { FollowupQualityQueryDto } from '../dto/followup-quality-query.dto';
import {
  FollowupQualityData,
  FollowupQualitySummary,
  CooperationDistribution,
} from '../interfaces/followup-quality-data.interface';

/**
 * 随访质量评估服务
 */
@Injectable()
export class FollowupQualityService {
  private readonly logger = new Logger(FollowupQualityService.name);

  constructor(private dataSource: DataSource) {}

  /**
   * 获取随访质量统计数据
   */
  async getFollowupQualityStatistics(
    query: FollowupQualityQueryDto,
  ): Promise<FollowupQualityData[]> {
    this.logger.log(`获取随访质量统计: ${JSON.stringify(query)}`);

    try {
      const { startDate, endDate } = this.processTimeRange(query);
      this.logger.log(`统计时间范围: ${startDate} ~ ${endDate}`);

      // 获取客服列表
      const staffList = await this.getStaffList();
      
      // 为每个客服计算质量指标
      const results: FollowupQualityData[] = [];
      
      for (const staff of staffList) {
        try {
          const qualityData = await this.getStaffQualityData(
            staff.id,
            staff.name,
            startDate,
            endDate,
            query.dictIds,
          );
          results.push(qualityData);
        } catch (error) {
          this.logger.error(
            `获取客服 ${staff.name} 质量数据失败: ${error.message}`,
          );
        }
      }

      // 过滤有效数据并按质量指标排序
      // 排序优先级：1. 平均配合度（降序）2. 优质率（降序）3. 有效随访数（降序）
      return results
        .filter(r => r.validFollowups > 0)
        .sort((a, b) => {
          // 首先按平均配合度降序
          if (b.avgCooperation !== a.avgCooperation) {
            return b.avgCooperation - a.avgCooperation;
          }
          // 其次按优质率降序（去除百分号后比较）
          const aHighRate = parseFloat(a.highCooperationRate.replace('%', ''));
          const bHighRate = parseFloat(b.highCooperationRate.replace('%', ''));
          if (bHighRate !== aHighRate) {
            return bHighRate - aHighRate;
          }
          // 最后按有效随访数降序
          return b.validFollowups - a.validFollowups;
        });
    } catch (error) {
      this.logger.error(
        `获取随访质量统计失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取随访质量汇总统计
   */
  async getFollowupQualitySummary(
    query: FollowupQualityQueryDto,
  ): Promise<FollowupQualitySummary> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);

      let summaryQuery = `
        SELECT
          COUNT(*) as total_valid_followups,
          AVG(IFNULL(tr.duration, 0)) as avg_call_duration,
          AVG(fr.customer_cooperation) as avg_cooperation,
          SUM(CASE WHEN fr.customer_cooperation >= 4 THEN 1 ELSE 0 END) as high_cooperation_count,
          SUM(CASE WHEN fr.customer_cooperation <= 2 THEN 1 ELSE 0 END) as low_cooperation_count,
          SUM(CASE WHEN tr.record_url IS NOT NULL AND tr.record_url != '' THEN 1 ELSE 0 END) as has_recording_count,
          SUM(CASE WHEN LENGTH(fr.content) > 0 THEN 1 ELSE 0 END) as content_complete_count
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id AND tr.end_status = 1
        WHERE fr.contact_result IN ('正常结束', '确定复查', '自行前往')
        AND DATE(fr.create_time) >= '${startDate}' 
        AND DATE(fr.create_time) <= '${endDate}'
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          summaryQuery += ` AND fr.staff_id IN (${staffIdArray.join(',')})`;
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          summaryQuery += ` AND ft.dict_id IN (${dictIdArray.join(',')})`;
        }
      }

      const result = await this.dataSource.query(summaryQuery);

      const totalValidFollowups = parseInt(
        result[0]?.total_valid_followups || '0',
        10,
      );
      const avgCallDuration = parseFloat(
        result[0]?.avg_call_duration || '0',
      );
      const avgCooperation = parseFloat(
        result[0]?.avg_cooperation || '0',
      );
      const highCooperationCount = parseInt(
        result[0]?.high_cooperation_count || '0',
        10,
      );
      const lowCooperationCount = parseInt(
        result[0]?.low_cooperation_count || '0',
        10,
      );
      const hasRecordingCount = parseInt(
        result[0]?.has_recording_count || '0',
        10,
      );
      const contentCompleteCount = parseInt(
        result[0]?.content_complete_count || '0',
        10,
      );

      // 计算二次随访率：统计客户已完成任务数>=2的占比
      let secondFollowupQuery = `
        SELECT 
          COUNT(DISTINCT customer_id) as total_customers,
          COUNT(DISTINCT CASE 
            WHEN completed_count >= 2 THEN customer_id 
            ELSE NULL 
          END) as second_followup_customers
        FROM (
          SELECT 
            ft.customer_id,
            SUM(CASE WHEN ft.status = 'completed' THEN 1 ELSE 0 END) as completed_count
          FROM Followup_Task ft
          WHERE DATE(ft.startDateTime) >= '${startDate}'
          AND DATE(ft.startDateTime) <= '${endDate}'
          GROUP BY ft.customer_id
        ) customer_stats
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          secondFollowupQuery = `
            SELECT 
              COUNT(DISTINCT customer_id) as total_customers,
              COUNT(DISTINCT CASE 
                WHEN completed_count >= 2 THEN customer_id 
                ELSE NULL 
              END) as second_followup_customers
            FROM (
              SELECT 
                ft.customer_id,
                SUM(CASE WHEN ft.status = 'completed' THEN 1 ELSE 0 END) as completed_count
              FROM Followup_Task ft
              WHERE ft.staff_id IN (${staffIdArray.join(',')})
              AND DATE(ft.startDateTime) >= '${startDate}'
              AND DATE(ft.startDateTime) <= '${endDate}'
              GROUP BY ft.customer_id
            ) customer_stats
          `;
        }
      }

      const secondFollowupResult = await this.dataSource.query(secondFollowupQuery);
      const totalCustomers = parseInt(secondFollowupResult[0]?.total_customers || '0', 10);
      const secondFollowupCustomers = parseInt(
        secondFollowupResult[0]?.second_followup_customers || '0',
        10,
      );

      return {
        totalValidFollowups,
        avgCallDuration: Math.round(avgCallDuration),
        avgCooperation: parseFloat(avgCooperation.toFixed(2)),
        highCooperationRate:
          totalValidFollowups > 0
            ? ((highCooperationCount / totalValidFollowups) * 100).toFixed(2) +
              '%'
            : '0.00%',
        lowCooperationRate:
          totalValidFollowups > 0
            ? ((lowCooperationCount / totalValidFollowups) * 100).toFixed(2) +
              '%'
            : '0.00%',
        recordingRate:
          totalValidFollowups > 0
            ? ((hasRecordingCount / totalValidFollowups) * 100).toFixed(2) + '%'
            : '0.00%',
        contentCompleteRate:
          totalValidFollowups > 0
            ? ((contentCompleteCount / totalValidFollowups) * 100).toFixed(2) +
              '%'
            : '0.00%',
        secondFollowupRate:
          totalCustomers > 0
            ? ((secondFollowupCustomers / totalCustomers) * 100).toFixed(2) + '%'
            : '0.00%',
      };
    } catch (error) {
      this.logger.error(
        `获取随访质量汇总统计失败: ${error.message}`,
        error.stack,
      );
      return {
        totalValidFollowups: 0,
        avgCallDuration: 0,
        avgCooperation: 0,
        highCooperationRate: '0.00%',
        lowCooperationRate: '0.00%',
        recordingRate: '0.00%',
        contentCompleteRate: '0.00%',
        secondFollowupRate: '0.00%',
      };
    }
  }

  /**
   * 获取配合度分布
   */
  async getCooperationDistribution(
    query: FollowupQualityQueryDto,
  ): Promise<CooperationDistribution[]> {
    try {
      const { startDate, endDate } = this.processTimeRange(query);

      let distributionQuery = `
        SELECT
          fr.customer_cooperation as level,
          COUNT(*) as count
        FROM Followup_Record fr
        INNER JOIN Followup_Task ft ON fr.task_id = ft.id
        WHERE fr.contact_result IN ('正常结束', '确定复查', '自行前往')
        AND fr.customer_cooperation IS NOT NULL
        AND DATE(fr.create_time) >= '${startDate}'
        AND DATE(fr.create_time) <= '${endDate}'
      `;

      if (query.staffIds) {
        const staffIdArray = query.staffIds.split(',').filter((id) => id.trim());
        if (staffIdArray.length > 0) {
          distributionQuery += ` AND fr.staff_id IN (${staffIdArray.join(',')})`;
        }
      }

      if (query.dictIds) {
        const dictIdArray = query.dictIds.split(',').filter((id) => id.trim());
        if (dictIdArray.length > 0) {
          distributionQuery += ` AND ft.dict_id IN (${dictIdArray.join(',')})`;
        }
      }

      distributionQuery += ` GROUP BY fr.customer_cooperation ORDER BY level`;

      const result = await this.dataSource.query(distributionQuery);

      const total = result.reduce((sum: number, row: any) => sum + parseInt(row.count || '0', 10), 0);

      return result.map((row: any) => ({
        level: parseInt(row.level, 10),
        count: parseInt(row.count || '0', 10),
        percentage:
          total > 0
            ? ((parseInt(row.count || '0', 10) / total) * 100).toFixed(2) + '%'
            : '0.00%',
      }));
    } catch (error) {
      this.logger.error(
        `获取配合度分布失败: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * 获取单个客服的质量数据
   */
  private async getStaffQualityData(
    staffId: number,
    staffName: string,
    startDate: string,
    endDate: string,
    dictIds?: string,
  ): Promise<FollowupQualityData> {
    let dataQuery = `
      SELECT
        COUNT(*) as valid_followups,
        AVG(IFNULL(tr.duration, 0)) as avg_call_duration,
        AVG(fr.customer_cooperation) as avg_cooperation,
        SUM(CASE WHEN fr.customer_cooperation >= 4 THEN 1 ELSE 0 END) as high_cooperation_count,
        SUM(CASE WHEN fr.customer_cooperation <= 2 THEN 1 ELSE 0 END) as low_cooperation_count,
        SUM(CASE WHEN tr.record_url IS NOT NULL AND tr.record_url != '' THEN 1 ELSE 0 END) as has_recording_count,
        SUM(CASE WHEN LENGTH(fr.content) > 0 THEN 1 ELSE 0 END) as content_complete_count
      FROM Followup_Record fr
      INNER JOIN Followup_Task ft ON fr.task_id = ft.id
      LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id AND tr.end_status = 1
      WHERE fr.contact_result IN ('正常结束', '确定复查', '自行前往')
      AND fr.staff_id = ${staffId}
      AND DATE(fr.create_time) >= '${startDate}'
      AND DATE(fr.create_time) <= '${endDate}'
    `;

    if (dictIds) {
      const dictIdArray = dictIds.split(',').filter((id) => id.trim());
      if (dictIdArray.length > 0) {
        dataQuery += ` AND ft.dict_id IN (${dictIdArray.join(',')})`;
      }
    }

    const result = await this.dataSource.query(dataQuery);

    const validFollowups = parseInt(result[0]?.valid_followups || '0', 10);
    const avgCallDuration = parseFloat(result[0]?.avg_call_duration || '0');
    const avgCooperation = parseFloat(result[0]?.avg_cooperation || '0');
    const highCooperationCount = parseInt(
      result[0]?.high_cooperation_count || '0',
      10,
    );
    const lowCooperationCount = parseInt(
      result[0]?.low_cooperation_count || '0',
      10,
    );
    const hasRecordingCount = parseInt(
      result[0]?.has_recording_count || '0',
      10,
    );
    const contentCompleteCount = parseInt(
      result[0]?.content_complete_count || '0',
      10,
    );

    // 计算二次随访率：统计客户已完成任务数>=2的占比
    let secondFollowupQuery = `
      SELECT 
        COUNT(DISTINCT customer_id) as total_customers,
        COUNT(DISTINCT CASE 
          WHEN completed_count >= 2 THEN customer_id 
          ELSE NULL 
        END) as second_followup_customers
      FROM (
        SELECT 
          ft.customer_id,
          SUM(CASE WHEN ft.status = 'completed' THEN 1 ELSE 0 END) as completed_count
        FROM Followup_Task ft
        WHERE ft.staff_id = ${staffId}
        AND DATE(ft.startDateTime) >= '${startDate}'
        AND DATE(ft.startDateTime) <= '${endDate}'
        GROUP BY ft.customer_id
      ) customer_stats
    `;

    const secondFollowupResult = await this.dataSource.query(
      secondFollowupQuery,
    );
    const totalCustomers = parseInt(
      secondFollowupResult[0]?.total_customers || '0',
      10,
    );
    const secondFollowupCustomers = parseInt(
      secondFollowupResult[0]?.second_followup_customers || '0',
      10,
    );

    return {
      staffId,
      staffName,
      validFollowups,
      avgCallDuration: Math.round(avgCallDuration),
      avgCooperation: parseFloat(avgCooperation.toFixed(2)),
      highCooperationRate:
        validFollowups > 0
          ? ((highCooperationCount / validFollowups) * 100).toFixed(2) + '%'
          : '0.00%',
      lowCooperationRate:
        validFollowups > 0
          ? ((lowCooperationCount / validFollowups) * 100).toFixed(2) + '%'
          : '0.00%',
      recordingRate:
        validFollowups > 0
          ? ((hasRecordingCount / validFollowups) * 100).toFixed(2) + '%'
          : '0.00%',
      contentCompleteRate:
        validFollowups > 0
          ? ((contentCompleteCount / validFollowups) * 100).toFixed(2) + '%'
          : '0.00%',
      secondFollowupRate:
        totalCustomers > 0
          ? ((secondFollowupCustomers / totalCustomers) * 100).toFixed(2) + '%'
          : '0.00%',
    };
  }

  /**
   * 获取客服列表（仅健管师）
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
  private processTimeRange(query: FollowupQualityQueryDto): {
    startDate: string;
    endDate: string;
  } {
    let startDate: string;
    let endDate: string;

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

      default: {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = formatLocalDate(firstDay);
        endDate = formatLocalDate(now);
      }
    }

    return { startDate, endDate };
  }
}
