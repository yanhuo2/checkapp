import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, Repository, DataSource } from "typeorm";
import { CreateFollowupTaskDto } from "./dto/create-followup-task.dto";
import { UpdateFollowupTaskDto } from "./dto/update-followup-task.dto";
import { FollowupTaskFilterDto } from "./dto/followup-task-filter.dto";
import {
  FollowupTaskStatisticsDto,
  FollowupTaskStatisticsResultDto,
  CategoryStatisticsDto,
} from "./dto/followup-task-statistics.dto";
import { BatchAssignDto } from "./dto/batch-assign.dto";
import { FollowupTask } from "./entities/followup-task.entity";
import { FollowupTaskOperationLog } from "./entities/followup-task-operation-log.entity";
import { FollowupRecordService } from "../followup-record/followup-record.service";
import { CreateFollowupRecordDto } from "../followup-record/dto/create-followup-record.dto";

@Injectable()
export class FollowupTaskService {
  private readonly logger = new Logger(FollowupTaskService.name);

  constructor(
    @InjectRepository(FollowupTask)
    private FollowupTaskRepository: Repository<FollowupTask>,
    private readonly followupRecordService: FollowupRecordService,
    private readonly dataSource: DataSource,
    @InjectRepository(FollowupTaskOperationLog)
    private followupTaskOperationLogRepository: Repository<FollowupTaskOperationLog>,
  ) { }

  /**
   * 规范化 AB 类筛选参数，兼容 string / string[] / 逗号分隔。
   */
  private normalizeAbnormalClass(input?: string | string[]): string[] {
    if (!input) return [];
    const values = Array.isArray(input) ? input : String(input).split(",");
    return values.map((v) => String(v).trim()).filter((v) => v === "A" || v === "B");
  }


  async create(
    createFollowupTaskDto: CreateFollowupTaskDto
  ): Promise<FollowupTask> {
    const task = this.FollowupTaskRepository.create({
      ...createFollowupTaskDto,
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.FollowupTaskRepository.save(task);
  }

  async findAll(): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find();
  }

  async findAllWithCustomer(): Promise<any[]> {
    // 使用原生SQL进行连表查询，包含随访记录信息
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name,
        o.ID as order_source_id,
        latest_order.ID as latest_order_id,
        COALESCE(o.bizType, latest_order.bizType) as bizType,
        COALESCE(o.subBizType, latest_order.subBizType) as subBizType,
        c.ID as customer_ID,
        c.Customer_Number as customer_Customer_Number,
        c.name as customer_name,
        c.gender as customer_gender,
        c.birthday as customer_birthday,
        c.status as customer_status,
        c.email as customer_email,
        c.address as customer_address,
        c.occupation as customer_occupation,
        c.marital_status as customer_marital_status,
        c.insurance_type as customer_insurance_type,
        c.blood_type as customer_blood_type,
        c.emergency_contact as customer_emergency_contact,
        c.emergency_phone as customer_emergency_phone,
        cp.Phone as customer_phone,
        o.Check_Group_Name AS task_order_group,
        latest_order.Check_Group_Name AS latest_order_group,
        COALESCE(o.Check_Group_Name, latest_order.Check_Group_Name, recent_groups.group1, recent_groups.group2, '-') AS coalesced_group_name,
        fr.create_time as last_call_time,
        fr.call_duration,
        fr.contact_result,
        fr.customer_cooperation,
        latest_script.updated_at as script_updated_at
        FROM Followup_Task t
        LEFT JOIN User u ON t.staff_id = u.ID
        LEFT JOIN Orders o ON t.order_id = o.ID
        LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
        LEFT JOIN Customer c ON t.customer_id = c.ID
        LEFT JOIN (
          SELECT 
            Customer_ID,
            Phone,
            ROW_NUMBER() OVER (
              PARTITION BY Customer_ID 
              ORDER BY 
                CASE WHEN is_primary = 1 THEN 0 ELSE 1 END,
                ID ASC
            ) as rn
          FROM Customer_Phone
        ) cp ON c.ID = cp.Customer_ID AND cp.rn = 1
        LEFT JOIN (
          SELECT
            Customer_ID,
            MAX(CASE WHEN rn = 1 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group1,
            MAX(CASE WHEN rn = 2 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group2
          FROM (
            SELECT o2.Customer_ID, o2.Check_Group_Name,
                   ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
            FROM Orders o2
          ) t_recent
          WHERE rn <= 2
          GROUP BY Customer_ID
        ) recent_groups ON recent_groups.Customer_ID = c.ID
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id 
          AND fr.create_time = (
            SELECT MAX(create_time) 
            FROM Followup_Record fr2 
            WHERE fr2.task_id = t.id
          )
        LEFT JOIN (
          SELECT 
            o2.Customer_ID, 
            o2.ID,
            o2.bizType,
            o2.subBizType,
            ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
          FROM Orders o2
        ) latest_order ON latest_order.Customer_ID = c.ID AND latest_order.rn = 1
        LEFT JOIN (
          SELECT 
            customer_id,
            MAX(updated_at) as updated_at
          FROM Ai_Script_Records
          GROUP BY customer_id
        ) latest_script ON latest_script.customer_id = c.ID
        ORDER BY t.startDateTime DESC, t.priority DESC
    `;

    let results;
    try {
      results = await this.FollowupTaskRepository.query(query);
    } catch (err) {
      this.logger.error(
        "Error executing followup task query (findAllWithCustomer)",
        err.stack || err.message
      );
      this.logger.debug("Query:", query);
      throw err;
    }

    // 转换结果格式
    return results.map((row) => {
      const task = {
        id: row.id,
        dict_id: row.dict_id,
        customer_id: row.customer_id,
        staff_id: row.staff_id,
        staff_name: row.staff_name,
        status: row.status,
        priority: row.priority,
        scheduled_time: row.scheduled_time,
        completed_time: row.completed_time,
        call_duration: row.call_duration,
        result: row.result,
        contact_method: row.contact_method,
        next_followup_time: row.next_followup_time,
        customer_rate: row.customer_rate,
        has_recording: row.has_recording,
        recording_id: row.recording_id,
        notes: row.notes,
        weight_score: row.weight_score,
        create_time: row.create_time,
        update_time: row.update_time,
        order_id: row.order_id,
        startDateTime: row.startDateTime,
        endDateTime: row.endDateTime,
        group_id: row.group_id,
        followup_type_name: row.followup_type_name,
        // 随访记录相关字段
        last_call_time: row.last_call_time,
        // SELECT 在分页查询中使用了别名 latest_call_duration/latest_contact_result，
        // 但在非分页查询中仍然是 call_duration/contact_result。为兼容两种情况，优先使用别名再回退到旧字段。
        latest_call_duration: row.latest_call_duration || row.call_duration,
        latest_contact_result: row.latest_contact_result || row.contact_result,
        latest_customer_cooperation: row.customer_cooperation,
        // 审批人相关字段
        last_auditor_id: row.last_auditor_id,
        last_auditor_name: row.last_auditor_name,
        last_audit_time: row.last_audit_time,
        last_audit_approved: row.last_audit_approved,
        script_updated_at: row.script_updated_at,
        order_source_id: row.order_source_id || null,
        latest_order_id: row.latest_order_id || null,
        customer: row.customer_ID
          ? {
            ID: row.customer_ID,
            customerId: row.customer_Customer_Number,
            name: row.customer_name,
            gender: row.customer_gender,
            birthday: row.customer_birthday,
            status: row.customer_status,
            email: row.customer_email,
            address: row.customer_address,
            occupation: row.customer_occupation,
            marital_status: row.customer_marital_status,
            insurance_type: row.customer_insurance_type,
            blood_type: row.customer_blood_type,
            emergency_contact: row.customer_emergency_contact,
            emergency_phone: row.customer_emergency_phone,
            phone: row.customer_phone,
            groupName: row.coalesced_group_name || "-",
          }
          : null,
      };

      return task;
    });
  }

  /**
   * 根据筛选条件获取随访任务（包含客户信息）
   */
  async findAllWithCustomerFiltered(filterDto: FollowupTaskFilterDto): Promise<{
    data: any[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    // 构建WHERE条件
    const whereConditions = [];
    const queryParams = [];

    // 时间范围筛选（支持精确日期范围查询）
    if (filterDto.startDateTime) {
      const startDate = new Date(filterDto.startDateTime);

      // 如果同时提供了endDateTime，使用精确的日期范围查询
      if (filterDto.endDateTime) {
        const endDate = new Date(filterDto.endDateTime);
        whereConditions.push("t.startDateTime >= ? AND t.startDateTime <= ?");
        queryParams.push(startDate);
        queryParams.push(endDate);
      } else {
        whereConditions.push("t.startDateTime >= ?");
        queryParams.push(startDate);
      }
    } else if (filterDto.endDateTime) {
      // 如果只提供了endDateTime，使用<=查询
      whereConditions.push("t.startDateTime <= ?");
      queryParams.push(new Date(filterDto.endDateTime));
    }

    // 任务状态筛选（支持单值或数组），将历史可能的 in_progress 规范为 processing
    if (filterDto.status) {
      if (Array.isArray(filterDto.status)) {
        const mappedStatuses = filterDto.status
          .filter((s) => s)
          .map((s) => (s === "in_progress" ? "processing" : s));
        const uniqueStatuses = Array.from(new Set(mappedStatuses));
        if (uniqueStatuses.length > 0) {
          const placeholders = uniqueStatuses.map(() => "?").join(", ");
          whereConditions.push(`t.status IN (${placeholders})`);
          queryParams.push(...uniqueStatuses);
        }
      } else {
        const statusValue =
          filterDto.status === "in_progress" ? "processing" : filterDto.status;
        whereConditions.push("t.status = ?");
        queryParams.push(statusValue);
      }
    }

    // 任务类型筛选（支持单值或数组）
    if (filterDto.taskType) {
      if (Array.isArray(filterDto.taskType)) {
        const types = filterDto.taskType
          .map((t) => parseInt(String(t)))
          .filter((t) => !isNaN(t));
        if (types.length > 0) {
          const placeholders = types.map(() => "?").join(", ");
          whereConditions.push(`t.dict_id IN (${placeholders})`);
          queryParams.push(...types);
        }
      } else {
        whereConditions.push("t.dict_id = ?");
        queryParams.push(filterDto.taskType);
      }
    }

    // 客户姓名筛选
    if (filterDto.customerName) {
      whereConditions.push("c.name LIKE ?");
      queryParams.push(`%${filterDto.customerName}%`);
    }

    // 客户手机号筛选
    if (filterDto.customerPhone) {
      whereConditions.push("cp.Phone LIKE ?");
      queryParams.push(`%${filterDto.customerPhone}%`);
    }

    // 健管师筛选
    if (filterDto.staffId) {
      whereConditions.push("t.staff_id = ?");
      queryParams.push(filterDto.staffId);
    }

    // 院区筛选
    if (filterDto.groupId) {
      whereConditions.push("t.group_id = ?");
      queryParams.push(filterDto.groupId);
    }

    // 体检类型筛选
    if (filterDto.bizType) {
      whereConditions.push("(o.bizType LIKE ? OR latest_order.bizType LIKE ?)");
      queryParams.push(`%${filterDto.bizType}%`);
      queryParams.push(`%${filterDto.bizType}%`);
    }

    // 体检类别筛选
    if (filterDto.subBizType) {
      whereConditions.push(
        "(o.subBizType LIKE ? OR latest_order.subBizType LIKE ?)"
      );
      queryParams.push(`%${filterDto.subBizType}%`);
      queryParams.push(`%${filterDto.subBizType}%`);
    }

    // 团检单位名称筛选（模糊匹配），匹配任务关联订单或客户最近两次订单的团检名称
    if (filterDto.groupName) {
      const trimmedGroupName = String(filterDto.groupName).trim();
      const likePattern = `%${trimmedGroupName}%`;
      whereConditions.push(
        "(o.Check_Group_Name LIKE ? OR recent_groups.group1 LIKE ? OR recent_groups.group2 LIKE ?)"
      );
      queryParams.push(likePattern, likePattern, likePattern);
    }

    // 优先级筛选
    if (filterDto.priority) {
      whereConditions.push("t.priority = ?");
      queryParams.push(filterDto.priority);
    }

    // 联系方式筛选
    if (filterDto.contactMethod) {
      whereConditions.push("t.contact_method = ?");
      queryParams.push(filterDto.contactMethod);
    }

    // AB类筛选：仅展示 AB 类任务类型，并要求订单存在对应分类的判定数据
    const abnormalClassValues = this.normalizeAbnormalClass(filterDto.abnormalClass);
    if (abnormalClassValues.length > 0) {
      const abDictCodeRows = await this.FollowupTaskRepository.query(
        `SELECT config_value FROM System_Config WHERE config_key = 'followup.ab_task_dict_code' AND is_enable = 1 LIMIT 1`
      );
      const abDictCode = abDictCodeRows?.[0]?.config_value || 'critical_abnormal_followup';
      whereConditions.push(`EXISTS (
        SELECT 1 FROM Followup_Task_Dict ftd2
        WHERE ftd2.id = t.dict_id AND ftd2.code = ?
      )`);
      queryParams.push(abDictCode);
      const placeholders = abnormalClassValues.map(() => "?").join(", ");
      whereConditions.push(`EXISTS (
        SELECT 1 FROM abnormal_classification_batch acb
        WHERE acb.customer_id = t.customer_id
        AND acb.order_id = t.order_id
        AND acb.classification_type IN (${placeholders})
      )`);
      queryParams.push(...abnormalClassValues);
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    // 获取分页参数
    const page = filterDto.page || 1;
    const pageSize = filterDto.pageSize || 10;
    const offset = (page - 1) * pageSize;

    // 查询总数
    const countQuery = `
      SELECT COUNT(*) as total
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Orders o ON t.order_id = o.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      LEFT JOIN Customer c ON t.customer_id = c.ID
      LEFT JOIN (
        SELECT 
          Customer_ID,
          Phone,
          ROW_NUMBER() OVER (
            PARTITION BY Customer_ID 
            ORDER BY 
              CASE WHEN is_primary = 1 THEN 0 ELSE 1 END,
              ID ASC
          ) as rn
        FROM Customer_Phone
      ) cp ON c.ID = cp.Customer_ID AND cp.rn = 1
      LEFT JOIN (
        SELECT 
          o2.Customer_ID, 
          o2.ID,
          o2.bizType,
          o2.subBizType,
          ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
        FROM Orders o2
      ) latest_order ON latest_order.Customer_ID = c.ID AND latest_order.rn = 1
      LEFT JOIN (
        SELECT
          Customer_ID,
          MAX(CASE WHEN rn = 1 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group1,
          MAX(CASE WHEN rn = 2 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group2
        FROM (
          SELECT o2.Customer_ID, o2.Check_Group_Name,
                 ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
          FROM Orders o2
        ) t_recent
        WHERE rn <= 2
        GROUP BY Customer_ID
      ) recent_groups ON recent_groups.Customer_ID = c.ID
      LEFT JOIN Followup_Record fr ON t.id = fr.task_id 
        AND fr.create_time = (
          SELECT MAX(create_time) 
          FROM Followup_Record fr2 
          WHERE fr2.task_id = t.id
        )
      ${whereClause}
    `;

    const countResult = await this.FollowupTaskRepository.query(
      countQuery,
      queryParams
    );
    const total = countResult[0]?.total || 0;
    const totalPages = Math.ceil(total / pageSize);

    // 构建完整查询（带分页）
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name,
        c.ID as customer_ID,
        c.Customer_Number as customer_Customer_Number,
        c.name as customer_name,
        c.gender as customer_gender,
        c.birthday as customer_birthday,
        c.status as customer_status,
        c.email as customer_email,
        c.address as customer_address,
        c.occupation as customer_occupation,
        c.marital_status as customer_marital_status,
        c.insurance_type as customer_insurance_type,
        c.blood_type as customer_blood_type,
        c.emergency_contact as customer_emergency_contact,
        c.emergency_phone as customer_emergency_phone,
        cp.Phone as customer_phone,
        COALESCE(
          recent_groups.group1,
          recent_groups.group2,
          '-'
        ) AS recent_group_name,
        fr.create_time as last_call_time,
        COALESCE(fr.call_duration, tr.duration) as latest_call_duration,
        fr.contact_result as latest_contact_result,
        fr.customer_cooperation,
        latest_script.updated_at as script_updated_at,
        (SELECT COUNT(DISTINCT acb.id) FROM abnormal_classification_batch acb 
         WHERE acb.customer_id = t.customer_id AND acb.order_id = t.order_id 
         AND acb.classification_type = 'A') as abnormal_a_count,
        (SELECT COUNT(DISTINCT acb.id) FROM abnormal_classification_batch acb 
         WHERE acb.customer_id = t.customer_id AND acb.order_id = t.order_id 
         AND acb.classification_type = 'B') as abnormal_b_count
        FROM Followup_Task t
        LEFT JOIN User u ON t.staff_id = u.ID
        LEFT JOIN Orders o ON t.order_id = o.ID
        LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
        LEFT JOIN Customer c ON t.customer_id = c.ID
        LEFT JOIN (
          SELECT 
            Customer_ID,
            Phone,
            ROW_NUMBER() OVER (
              PARTITION BY Customer_ID 
              ORDER BY 
                CASE WHEN is_primary = 1 THEN 0 ELSE 1 END,
                ID ASC
            ) as rn
          FROM Customer_Phone
        ) cp ON c.ID = cp.Customer_ID AND cp.rn = 1
        LEFT JOIN (
          SELECT
            Customer_ID,
            MAX(CASE WHEN rn = 1 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group1,
            MAX(CASE WHEN rn = 2 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group2
          FROM (
            SELECT o2.Customer_ID, o2.Check_Group_Name,
                   ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
            FROM Orders o2
          ) t_recent
          WHERE rn <= 2
          GROUP BY Customer_ID
        ) recent_groups ON recent_groups.Customer_ID = c.ID
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id 
          AND fr.create_time = (
            SELECT MAX(create_time) 
            FROM Followup_Record fr2 
            WHERE fr2.task_id = t.id
          )
        LEFT JOIN Tel_Record tr ON fr.session_id = tr.session_id
        LEFT JOIN (
          SELECT 
            o2.Customer_ID, 
            o2.ID as latest_order_id,
            o2.bizType,
            o2.subBizType,
            ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
          FROM Orders o2
        ) latest_order ON latest_order.Customer_ID = c.ID AND latest_order.rn = 1
        LEFT JOIN (
          SELECT 
            customer_id,
            MAX(updated_at) as updated_at
          FROM Ai_Script_Records
          GROUP BY customer_id
        ) latest_script ON latest_script.customer_id = c.ID
        ${whereClause}
        ORDER BY t.startDateTime DESC, t.priority DESC, t.id DESC
        LIMIT ? OFFSET ?
    `;

    const paginatedParams = [...queryParams, pageSize, offset];
    let results;
    try {
      results = await this.FollowupTaskRepository.query(query, paginatedParams);
    } catch (err) {
      this.logger.error(
        "Error executing followup task filtered query",
        err.stack || err.message
      );
      this.logger.debug("Query:", query);
      this.logger.debug("Params:", JSON.stringify(paginatedParams));
      throw err;
    }

    // 调试日志：当使用体检类型或体检类别筛选时，记录首条返回记录的来源订单信息，便于排查显示为空的问题
    try {
      if (filterDto.bizType || filterDto.subBizType) {
        const debugSample = results && results.length > 0 ? results[0] : null;
        if (debugSample) {
          this.logger.debug(
            `FollowupTask filter sample - task_id=${debugSample.id}, task_order_id=${debugSample.order_id || "NULL"}, latest_order_id=${debugSample.latest_order_id || "NULL"}, bizType=${debugSample.bizType || "NULL"}, subBizType=${debugSample.subBizType || "NULL"}`
          );
        } else {
          this.logger.debug(
            "FollowupTask filter returned no results for bizType/subBizType filter"
          );
        }
      }
    } catch (e) {
      this.logger.debug(
        "Failed to log followup task debug sample: " + e.message
      );
    }

    // 查询每个客户在当天的任务数量（用于前端显示红色名字）
    // 注意：只使用时间范围条件，忽略其他筛选条件（状态、任务类型等）
    // 这样可以统计"当天同一客户的所有任务数"
    const timeOnlyConditions = [];
    const timeOnlyParams = [];

    // 只添加时间范围条件
    if (filterDto.startDateTime) {
      const startDate = new Date(filterDto.startDateTime);
      if (filterDto.endDateTime) {
        const endDate = new Date(filterDto.endDateTime);
        timeOnlyConditions.push(
          "t.startDateTime >= ? AND t.startDateTime <= ?"
        );
        timeOnlyParams.push(startDate);
        timeOnlyParams.push(endDate);
      } else {
        timeOnlyConditions.push("t.startDateTime >= ?");
        timeOnlyParams.push(startDate);
      }
    } else if (filterDto.endDateTime) {
      timeOnlyConditions.push("t.startDateTime <= ?");
      timeOnlyParams.push(new Date(filterDto.endDateTime));
    }

    const timeOnlyWhereClause =
      timeOnlyConditions.length > 0
        ? "WHERE " + timeOnlyConditions.join(" AND ")
        : "";

    const customerTaskCountQuery = `
      SELECT 
        t.customer_id,
        COUNT(*) as task_count
      FROM Followup_Task t
      ${timeOnlyWhereClause}
      GROUP BY t.customer_id
    `;

    const customerTaskCounts = await this.FollowupTaskRepository.query(
      customerTaskCountQuery,
      timeOnlyParams
    );
    const customerTaskCountMap = {};
    customerTaskCounts.forEach((row) => {
      customerTaskCountMap[row.customer_id] = row.task_count;
    });

    // 转换结果格式（逐行处理，必要时回退查询 Orders，保证能拿到 bizType/subBizType）
    const data: any[] = [];
    for (const row of results) {
      // start with values returned by main query
      let biz = row.bizType || null;
      let subBiz = row.subBizType || null;

      // debug holders for source values
      let orderSourceBiz: string | null = null;
      let orderSourceSubBiz: string | null = null;
      let latestOrderBiz: string | null = null;
      let latestOrderSubBiz: string | null = null;

      try {
        // first, try the task's associated order (row.order_id)
        if ((!biz || !subBiz) && row.order_id) {
          const orderRows = await this.FollowupTaskRepository.query(
            "SELECT bizType, subBizType, Check_Group_Name FROM Orders WHERE ID = ?",
            [row.order_id]
          );
          if (orderRows && orderRows.length > 0) {
            orderSourceBiz = orderRows[0].bizType || null;
            orderSourceSubBiz = orderRows[0].subBizType || null;
            if (!biz && orderSourceBiz) biz = orderSourceBiz;
            if (!subBiz && orderSourceSubBiz) subBiz = orderSourceSubBiz;
          }
        }

        // second, if still missing, fallback to customer's latest order
        if ((!biz || !subBiz) && row.customer_id) {
          const latestRows = await this.FollowupTaskRepository.query(
            "SELECT ID, bizType, subBizType, Check_Group_Name FROM Orders WHERE Customer_ID = ? ORDER BY Order_Time DESC, ID DESC LIMIT 1",
            [row.customer_id]
          );
          if (latestRows && latestRows.length > 0) {
            latestOrderBiz = latestRows[0].bizType || null;
            latestOrderSubBiz = latestRows[0].subBizType || null;
            if (!biz && latestOrderBiz) biz = latestOrderBiz;
            if (!subBiz && latestOrderSubBiz) subBiz = latestOrderSubBiz;
          }
        }
      } catch (err) {
        // log but don't fail whole request
        this.logger.debug(
          "Error querying Orders for bizType fallback: " +
          (err && err.message ? err.message : String(err))
        );
      }

      const task = {
        id: row.id,
        dict_id: row.dict_id,
        customer_id: row.customer_id,
        staff_id: row.staff_id,
        staff_name: row.staff_name,
        status: row.status,
        priority: row.priority,
        scheduled_time: row.scheduled_time,
        completed_time: row.completed_time,
        call_duration: row.call_duration,
        result: row.result,
        contact_method: row.contact_method,
        next_followup_time: row.next_followup_time,
        customer_rate: row.customer_rate,
        has_recording: row.has_recording,
        recording_id: row.recording_id,
        notes: row.notes,
        weight_score: row.weight_score,
        create_time: row.create_time,
        update_time: row.update_time,
        order_id: row.order_id,
        startDateTime: row.startDateTime,
        endDateTime: row.endDateTime,
        group_id: row.group_id,
        followup_type_name: row.followup_type_name,
        // 该客户在整个结果集中的任务总数
        customer_task_count: customerTaskCountMap[row.customer_id] || 1,
        // 随访记录相关字段
        last_call_time: row.last_call_time,
        // SELECT 可能使用别名 latest_call_duration/latest_contact_result，兼容两种情况
        latest_call_duration: row.latest_call_duration || row.call_duration,
        latest_contact_result: row.latest_contact_result || row.contact_result,
        latest_customer_cooperation: row.customer_cooperation,
        // 审批人相关字段
        last_auditor_id: row.last_auditor_id,
        last_auditor_name: row.last_auditor_name,
        last_audit_time: row.last_audit_time,
        last_audit_approved: row.last_audit_approved,
        script_updated_at: row.script_updated_at,
        // AB类异常统计
        abnormal_a_count: row.abnormal_a_count || 0,
        abnormal_b_count: row.abnormal_b_count || 0,
        // 订单相关的体检类型/类别（优先主订单，其次客户最新订单）
        bizType: biz,
        subBizType: subBiz,
        // debug fields to help trace data source
        _debug_order_source_biz: orderSourceBiz,
        _debug_order_source_subbiz: orderSourceSubBiz,
        _debug_latest_order_biz: latestOrderBiz,
        _debug_latest_order_subbiz: latestOrderSubBiz,
        _debug_main_row_biz: row.bizType || null,
        _debug_main_row_subbiz: row.subBizType || null,
        customer: row.customer_ID
          ? {
            ID: row.customer_ID,
            customerId: row.customer_Customer_Number,
            name: row.customer_name,
            gender: row.customer_gender,
            birthday: row.customer_birthday,
            status: row.customer_status,
            email: row.customer_email,
            address: row.customer_address,
            occupation: row.customer_occupation,
            marital_status: row.customer_marital_status,
            insurance_type: row.customer_insurance_type,
            blood_type: row.customer_blood_type,
            emergency_contact: row.customer_emergency_contact,
            emergency_phone: row.customer_emergency_phone,
            phone: row.customer_phone,
            groupName: row.recent_group_name || "-",
          }
          : null,
      };

      data.push(task);
    }

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: {
        startDateTime: Between(startDate, endDate),
      },
      order: {
        startDateTime: "ASC",
        priority: "DESC", // 优先级高的排前面
      },
    });
  }

  async findByStaffId(staffId: number): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: { staff_id: staffId },
      order: {
        startDateTime: "ASC",
        priority: "DESC",
      },
    });
  }

  async findByDictId(dictId: number): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: { dict_id: dictId },
      order: { startDateTime: "ASC" },
    });
  }

  async findByStatus(status: string): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: { status },
      order: { startDateTime: "ASC" },
    });
  }

  async findByCustomerId(customerId: number): Promise<any[]> {
    // 使用原生SQL进行连表查询，获取负责人员姓名和随访任务类型名称
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name,
        d.code as dict_code
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      WHERE t.customer_id = ?
      ORDER BY t.startDateTime DESC
    `;

    const results = await this.FollowupTaskRepository.query(query, [
      customerId,
    ]);

    // 转换结果格式
    return results.map((row) => ({
      id: row.id,
      dict_id: row.dict_id,
      customer_id: row.customer_id,
      staff_id: row.staff_id,
      staff_name: row.staff_name,
      status: row.status,
      priority: row.priority,
      contact_method: row.contact_method,
      notes: row.notes,
      weight_score: row.weight_score,
      order_id: row.order_id,
      create_time: row.create_time,
      update_time: row.update_time,
      startDateTime: row.startDateTime,
      endDateTime: row.endDateTime,
      group_id: row.group_id,
      followup_type_name: row.followup_type_name,
      dict_code: row.dict_code,
    }));
  }

  /**
   * 获取客户最新订单的随访任务信息
   * @param customerId 客户ID
   * @returns 订单和随访任务信息
   */
  async getLatestTaskByCustomerId(customerId: number): Promise<any> {
    this.logger.log(`获取客户 ${customerId} 的最新订单随访任务信息`);

    const query = `
      SELECT 
        o.ID as orderId,
        o.Order_Code as orderCode,
        o.Order_Time as orderTime,
        ft.id as taskId,
        ft.dict_id as dictId,
        ftd.name as taskName,
        ftd.code as taskCode,
        ft.status as taskStatus
      FROM Orders o
      LEFT JOIN Followup_Task ft ON o.ID = ft.order_id
      LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
      WHERE o.Customer_ID = ?
      ORDER BY o.Order_Time DESC
      LIMIT 1
    `;

    const results = await this.FollowupTaskRepository.query(query, [
      customerId,
    ]);

    if (!results || results.length === 0) {
      throw new NotFoundException(`未找到客户ID ${customerId} 的订单信息`);
    }

    const row = results[0];
    return {
      orderId: row.orderId,
      orderCode: row.orderCode,
      orderTime: row.orderTime,
      taskId: row.taskId,
      dictId: row.dictId,
      taskName: row.taskName,
      taskCode: row.taskCode,
      taskStatus: row.taskStatus,
    };
  }

  async findOne(id: number): Promise<any> {
    // 使用原生SQL进行连表查询，获取负责人员姓名和随访任务类型名称
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      WHERE t.id = ?
    `;

    const results = await this.FollowupTaskRepository.query(query, [id]);

    if (!results || results.length === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }

    const row = results[0];
    return {
      id: row.id,
      dict_id: row.dict_id,
      customer_id: row.customer_id,
      staff_id: row.staff_id,
      staff_name: row.staff_name,
      status: row.status,
      priority: row.priority,
      contact_method: row.contact_method,
      notes: row.notes,
      weight_score: row.weight_score,
      order_id: row.order_id,
      create_time: row.create_time,
      update_time: row.update_time,
      startDateTime: row.startDateTime,
      endDateTime: row.endDateTime,
      group_id: row.group_id,
      followup_type_name: row.followup_type_name,
    };
  }

  async update(
    id: number,
    updateFollowupTaskDto: UpdateFollowupTaskDto,
    operatorName?: string,
    operatorRole?: string,
    clientIp?: string,
    userAgent?: string,
    operatorId?: number
  ): Promise<FollowupTask> {
    const task = await this.findOne(id);
    // old snapshot for diff
    const oldSnapshot = { ...task };

    // 验证时间字段
    if (
      updateFollowupTaskDto.startDateTime !== undefined &&
      !updateFollowupTaskDto.startDateTime
    ) {
      throw new Error("任务起始时间不能为空");
    }

    if (
      updateFollowupTaskDto.endDateTime !== undefined &&
      !updateFollowupTaskDto.endDateTime
    ) {
      throw new Error("任务截止时间不能为空");
    }

    // 如果同时更新了开始时间和结束时间，验证时间逻辑关系
    if (
      updateFollowupTaskDto.startDateTime &&
      updateFollowupTaskDto.endDateTime
    ) {
      const startTime = new Date(updateFollowupTaskDto.startDateTime);
      const endTime = new Date(updateFollowupTaskDto.endDateTime);

      if (endTime <= startTime) {
        throw new Error("任务截止时间必须晚于起始时间");
      }
    }

    // 如果只更新了其中一个时间，需要与现有时间进行比较
    if (
      updateFollowupTaskDto.startDateTime &&
      !updateFollowupTaskDto.endDateTime &&
      task.endDateTime
    ) {
      const startTime = new Date(updateFollowupTaskDto.startDateTime);
      const existingEndTime = new Date(task.endDateTime);

      if (existingEndTime <= startTime) {
        throw new Error("任务起始时间不能晚于已设置的截止时间");
      }
    }

    if (
      updateFollowupTaskDto.endDateTime &&
      !updateFollowupTaskDto.startDateTime &&
      task.startDateTime
    ) {
      const endTime = new Date(updateFollowupTaskDto.endDateTime);
      const existingStartTime = new Date(task.startDateTime);

      if (endTime <= existingStartTime) {
        throw new Error("任务截止时间必须晚于已设置的起始时间");
      }
    }

    // apply updates
    const newTaskData = {
      ...task,
      ...updateFollowupTaskDto,
      update_time: new Date(),
    };

    const savedTask = await this.FollowupTaskRepository.save(newTaskData);

    // build description of changes
    try {
      // helper to normalize values for comparison (strip HTML, normalize dates)
      const normalizeForCompare = (v: any): string => {
        if (v === undefined || v === null) return "";
        if (v instanceof Date) return v.toISOString();
        if (typeof v === "string") {
          const stripped = v.replace(/<[^>]*>/g, "").trim();
          // if it's a date string, parse to ISO
          if (!isNaN(Date.parse(stripped))) return new Date(stripped).toISOString();
          return stripped;
        }
        try {
          return String(v);
        } catch (e) {
          return "";
        }
      };

      const changedKeys = Object.keys(updateFollowupTaskDto).filter((k) => {
        const oldVal = (oldSnapshot as any)[k];
        const newVal = (updateFollowupTaskDto as any)[k];
        const oldStr = normalizeForCompare(oldVal);
        const newStr = normalizeForCompare(newVal instanceof Date ? new Date(newVal) : newVal);
        return oldStr !== newStr;
      });

      let description = "";
      if (changedKeys.length > 0) {
        const parts: string[] = [];
        for (const key of changedKeys) {
          const oldVal = (oldSnapshot as any)[key];
          const newVal = (updateFollowupTaskDto as any)[key];
          // If this is a date-like field, compare by minute to avoid second/formatting differences
          const dateKeys = new Set([
            "startDateTime",
            "start_date",
            "start_time",
            "endDateTime",
            "end_date",
            "end_time",
          ]);
          if (dateKeys.has(key)) {
            const parseDate = (val: any): Date | null => {
              try {
                if (val === undefined || val === null || val === "") return null;
                const d = new Date(val);
                return isNaN(d.getTime()) ? null : d;
              } catch (e) {
                return null;
              }
            };
            const dOld = parseDate(oldVal);
            const dNew = parseDate(newVal);
            if (dOld && dNew) {
              const mOld = Math.floor(dOld.getTime() / 60000);
              const mNew = Math.floor(dNew.getTime() / 60000);
              if (mOld === mNew) {
                continue;
              }
            }
          }
          // Final normalized comparison to avoid false positives (strip HTML, normalize dates)
          const normalizedOldFinal = ((): string => {
            if (oldVal === undefined || oldVal === null) return "";
            if (oldVal instanceof Date) return oldVal.toISOString();
            if (typeof oldVal === "string") {
              const s = oldVal.replace(/<[^>]*>/g, "").replace(/\u00A0/g, " ").trim();
              return !isNaN(Date.parse(s)) ? new Date(s).toISOString() : s.replace(/\s+/g, " ");
            }
            return String(oldVal);
          })();
          const normalizedNewFinal = ((): string => {
            const v = newVal instanceof Date ? newVal : newVal;
            if (v === undefined || v === null) return "";
            if (v instanceof Date) return v.toISOString();
            if (typeof v === "string") {
              const s = v.replace(/<[^>]*>/g, "").replace(/\u00A0/g, " ").trim();
              return !isNaN(Date.parse(s)) ? new Date(s).toISOString() : s.replace(/\s+/g, " ");
            }
            return String(v);
          })();
          if (normalizedOldFinal === normalizedNewFinal) {
            continue;
          }
          // format values
          const formatValue = (v: any) => {
            if (v === undefined || v === null) return "";
            if (v instanceof Date) return v.toLocaleString("zh-CN");
            // try parse ISO date string
            if (typeof v === "string" && !isNaN(Date.parse(v))) {
              return new Date(v).toLocaleString("zh-CN");
            }
            return String(v);
          };

          const oldStr = formatValue(oldVal);
          const newStr = formatValue(newVal);
          // normalize whitespace for robust comparison and skip if equal after normalization
          const normalizeWhitespace = (s: string) => s.replace(/\s+/g, " ").trim();
          if (normalizeWhitespace(oldStr) === normalizeWhitespace(newStr)) {
            // treat as unchanged, skip recording this field
            continue;
          }

          // Map common keys to Chinese phrases
          // Special handling for numeric weight to avoid false positives
          if (key === "weight_score" || key === "weightScore") {
            const oldNum = Number(oldVal);
            const newNum = Number(newVal);
            if (!Number.isNaN(oldNum) && !Number.isNaN(newNum) && oldNum === newNum) {
              continue;
            }
            parts.push(`权重由${formatValue(oldVal)}修改为${formatValue(newVal)}`);
            continue;
          }
          if (key === "status") {
            const statusLabelMap: Record<string, string> = {
              pending: "待处理",
              processing: "进行中",
              "处理中": "进行中",
              completed: "已完成",
              cancelled: "已取消",
              "待处理": "待处理",
              "已完成": "已完成",
              "已取消": "已取消",
              "进行中": "进行中",
            };
            const oldLabel = statusLabelMap[String(oldVal)] || (oldVal === undefined || oldVal === null ? "" : String(oldVal));
            const newLabel = statusLabelMap[String(newVal)] || (newVal === undefined || newVal === null ? "" : String(newVal));
            parts.push(`状态由${oldLabel}修改为${newLabel}`);
          } else if (key === "staff_id" || key === "staffId") {
            // resolve old and new staff names
            //let oldName = formatValue(oldVal);
            let oldName = "无";
            let newName = formatValue(newVal);
            try {
              if (oldVal) {
                const rowsOld: any[] = await this.dataSource.query(
                  "SELECT Name FROM User WHERE ID = ? LIMIT 1",
                  [oldVal]
                );
                if (rowsOld && rowsOld.length > 0 && rowsOld[0].Name) oldName = rowsOld[0].Name;
              }
            } catch (e) { }
            try {
              if (newVal) {
                const rowsNew: any[] = await this.dataSource.query(
                  "SELECT Name FROM User WHERE ID = ? LIMIT 1",
                  [newVal]
                );
                if (rowsNew && rowsNew.length > 0 && rowsNew[0].Name) newName = rowsNew[0].Name;
              }
            } catch (e) { }
            parts.push(`客服人员由${oldName}修改为${newName}`);
          } else if (key === "dict_id" || key === "dictId") {
            // resolve dict name for old and new
            let oldDictName = formatValue(oldVal);
            let newDictName = formatValue(newVal);
            try {
              if (oldVal) {
                const rowsOld: any[] = await this.dataSource.query(
                  "SELECT name FROM Followup_Task_Dict WHERE id = ? LIMIT 1",
                  [oldVal]
                );
                if (rowsOld && rowsOld.length > 0 && rowsOld[0].name) oldDictName = rowsOld[0].name;
              }
            } catch (e) { }
            try {
              if (newVal) {
                const rowsNew: any[] = await this.dataSource.query(
                  "SELECT name FROM Followup_Task_Dict WHERE id = ? LIMIT 1",
                  [newVal]
                );
                if (rowsNew && rowsNew.length > 0 && rowsNew[0].name) newDictName = rowsNew[0].name;
              }
            } catch (e) { }
            parts.push(`随访任务类型由${oldDictName}修改为${newDictName}`);
          } else if (key === "startDateTime" || key === "start_date" || key === "start_time") {
            parts.push(`任务开始时间由${oldStr}修改为${newStr}`);
          } else if (key === "endDateTime" || key === "end_date" || key === "end_time") {
            parts.push(`任务截止时间由${oldStr}修改为${newStr}`);
          } else if (key === "contact_method") {
            parts.push(`联系方式修改为${newStr}`);
          } else if (key === "contact_result") {
            parts.push(`联系结果修改为${newStr}`);
          } else if (key === "notes" || key === "description" || key === "taskNotes") {
            parts.push(`任务备注由${oldStr}修改为${newStr}`);
          } else if (key === "order_id" || key === "orderId") {
            parts.push(`关联订单ID由${oldStr}修改为${newStr}`);
          } else if (key === "priority") {
            // priority map for old and new
            const priorityMap: Record<string, string> = {
              high: "高",
              normal: "中",
              low: "低",
              "高": "高",
              "中": "中",
              "低": "低",
            };
            const oldLabel = priorityMap[String(oldVal)] || oldStr;
            const newLabel = priorityMap[String(newVal)] || newStr;
            parts.push(`优先级由${oldLabel}修改为${newLabel}`);
          } else if (key === "weight_score" || key === "weightScore") {
            const oldNum = Number(oldVal);
            const newNum = Number(newVal);
            if (!Number.isNaN(oldNum) && !Number.isNaN(newNum) && oldNum === newNum) {
              continue;
            }
            parts.push(`权重由${formatValue(oldVal)}修改为${formatValue(newVal)}`);
          } else if (key === "priority") {
            parts.push(`优先级修改为${newStr}`);
          } else {
            // fallback: show field name and new value
            parts.push(`字段(${key})修改为${newStr}`);
          }
        }
        description = parts.join("； ");
      } else {
        description = "未改变任何字段";
      }

      // persist operation log (only allowed columns)
      const op = this.followupTaskOperationLogRepository.create({
        taskId: savedTask.id,
        operatorId: operatorId || null,
        operatorName: operatorName || null,
        description: description,
        createTime: new Date(),
      });

      await this.followupTaskOperationLogRepository.save(op);
      this.logger.log(`🔒 已记录随访任务编辑日志: task=${savedTask.id}, operator=${operatorName || operatorId}`);
    } catch (err) {
      this.logger.error("记录随访任务编辑日志失败: " + (err && err.message ? err.message : String(err)));
    }

    return savedTask;
  }

  /**
   * 更新任务状态
   * 当状态改变时，自动创建一条随访记录（用于记录客服完成任务但未提交详细记录的情况）
   * @param id 任务ID
   * @param status 新状态
   * @param currentUserId 当前用户ID（可选，从请求上下文获取）
   * @param sessionId 通话会话ID（可选，从前端 localStorage 传递）
   * @returns 更新后的任务
   */
  async updateStatus(
    id: number,
    status: string,
    currentUserId?: number,
    sessionId?: string,
    operatorName?: string,
    operatorRole?: string,
    clientIp?: string,
    userAgent?: string
  ): Promise<FollowupTask> {
    const task = await this.findOne(id);
    const oldStatus = task.status;

    task.status = status;
    task.update_time = new Date();

    // 保存任务状态
    const updatedTask = await this.FollowupTaskRepository.save(task);

    // 如果状态发生了变化，检查是否需要自动创建随访记录
    if (oldStatus !== status) {
      // 记录操作审计（尽量在最开始记录，保证即使后续出错也有审计）
      try {
        const statusLabelMap: Record<string, string> = {
          pending: "待处理",
          processing: "进行中",
          completed: "已完成",
          cancelled: "已取消",
          "处理中": "进行中",
        };
        const oldLabel = statusLabelMap[String(oldStatus)] || String(oldStatus || "");
        const newLabel = statusLabelMap[String(status)] || String(status || "");
        const op = this.followupTaskOperationLogRepository.create({
          taskId: task.id,
          operatorId: currentUserId || null,
          operatorName: operatorName || null,
          description: `状态由${oldLabel}修改为${newLabel}`,
          createTime: new Date(),
        });
        await this.followupTaskOperationLogRepository.save(op);
        this.logger.log(`🔒 已记录随访任务操作日志: task=${task.id}, operator=${operatorName || currentUserId}`);
      } catch (err) {
        this.logger.error("记录随访任务操作日志失败: " + (err && err.message ? err.message : String(err)));
      }
      this.logger.log(
        `任务 ${id} 状态从 ${oldStatus} 变更为 ${status}，检查是否需要自动创建随访记录`
      );

      try {
        // 检查该任务是否已有随访记录
        const existingRecordsQuery = `
          SELECT COUNT(*) as count 
          FROM Followup_Record 
          WHERE task_id = ?
        `;
        const existingRecords = await this.dataSource.query(
          existingRecordsQuery,
          [task.id]
        );
        const hasExistingRecords = existingRecords[0].count > 0;

        if (hasExistingRecords) {
          this.logger.log(
            `⏭️  任务 ${id} 已有随访记录（${existingRecords[0].count}条），跳过自动创建`
          );
          return updatedTask;
        }

        this.logger.log(`📝 任务 ${id} 没有随访记录，准备自动创建`);

        // 使用任务的负责人ID，如果有传入currentUserId则使用currentUserId
        const staffId = currentUserId || task.staff_id;

        // 创建随访记录DTO
        const createRecordDto: CreateFollowupRecordDto = {
          task_id: task.id,
          customer_id: task.customer_id,
          staff_id: staffId,
          content: "未提交随访记录",
          contact_method: "other", // 使用"其他"方式
          contact_result: "其他/特殊情况", // 使用"其他/特殊情况"结果
          call_duration: null,
          customer_cooperation: null,
          has_recording: 0,
          recording_id: null,
          session_id: sessionId || null, // 使用前端传递的 sessionId
        };

        // 如果有 sessionId，记录日志
        if (sessionId) {
          this.logger.log(`📝 使用前端传递的 SessionId: ${sessionId}`);
        }

        // 创建随访记录
        const followupRecord =
          await this.followupRecordService.create(createRecordDto);
        this.logger.log(
          `✅ 自动创建随访记录成功: ID=${followupRecord.id}, 任务ID=${task.id}, SessionId=${sessionId || "无"}`
        );

        // 如果有 sessionId，尝试通过 sessionId 关联录音记录
        // 如果没有 sessionId，尝试通过电话号码和时间窗口关联
        await this.linkRecordingToFollowupRecord(
          followupRecord.id,
          task.customer_id,
          sessionId
        );
      } catch (error) {
        // 记录错误但不影响状态更新
        this.logger.error(
          `自动创建随访记录失败: ${error.message}`,
          error.stack
        );
      }
    }

    return updatedTask;
  }

  /**
   * 关联录音记录到随访记录
   *
   * 关联策略（按优先级）：
   * 1. 优先通过 session_id 精确匹配（如果前端传递了 sessionId）
   * 2. 通过客户电话号码和时间窗口模糊匹配最近的通话记录
   *
   * 注意：Tel_Record 表的数据是由腾讯云呼叫中心（TCCC）webhook 自动插入的，
   * 前端在提交随访记录时会将 sessionId 从 localStorage 读取并保存到 Followup_Record 表。
   * 现在支持在更新任务状态时，前端将 sessionId 作为参数传递给后端。
   *
   * @param followupRecordId 随访记录ID
   * @param customerId 客户ID
   * @param sessionId 通话会话ID（可选，如果提供则优先使用）
   */
  private async linkRecordingToFollowupRecord(
    followupRecordId: number,
    customerId: number,
    sessionId?: string
  ): Promise<void> {
    try {
      // 策略1：如果提供了 sessionId，优先通过 sessionId 精确匹配
      if (sessionId) {
        this.logger.log(`🎯 使用 SessionId 精确匹配: ${sessionId}`);

        const telRecordBySessionQuery = `
          SELECT 
            tr.id,
            tr.record_id,
            tr.session_id,
            tr.duration
          FROM Tel_Record tr
          WHERE tr.session_id = ?
          LIMIT 1
        `;

        const telRecords = await this.dataSource.query(
          telRecordBySessionQuery,
          [sessionId]
        );

        if (telRecords && telRecords.length > 0) {
          const telRecord = telRecords[0];

          // 更新随访记录，关联录音信息
          const updateQuery = `
            UPDATE Followup_Record
            SET 
              recording_id = ?,
              session_id = ?,
              has_recording = 1,
              call_duration = ?
            WHERE id = ?
          `;

          await this.dataSource.query(updateQuery, [
            telRecord.record_id,
            telRecord.session_id,
            telRecord.duration || 0,
            followupRecordId,
          ]);

          this.logger.log(
            `✅ 通过 SessionId 成功关联录音: 随访记录ID=${followupRecordId}, 录音ID=${telRecord.record_id}, SessionID=${sessionId}`
          );
          return; // 成功关联，直接返回
        } else {
          this.logger.log(
            `⚠️ 通过 SessionId 未找到通话记录: ${sessionId}，尝试使用备用方案（电话号码+时间窗口）`
          );
          // 继续执行策略2
        }
      }

      // 策略2：通过客户电话号码和时间窗口模糊匹配
      this.logger.log(`🔍 使用电话号码和时间窗口模糊匹配`);

      // 查询客户的电话号码
      const customerPhoneQuery = `
        SELECT Phone 
        FROM Customer_Phone 
        WHERE Customer_ID = ?
        ORDER BY 
          CASE WHEN is_primary = 1 THEN 0 ELSE 1 END,
          ID ASC
        LIMIT 1
      `;

      const customerPhones = await this.dataSource.query(customerPhoneQuery, [
        customerId,
      ]);

      if (!customerPhones || customerPhones.length === 0) {
        this.logger.log(`未找到客户电话: 客户ID=${customerId}`);
        return;
      }

      const customerPhone = customerPhones[0].Phone;

      // 格式化电话号码（添加0086前缀）
      const formattedPhone = customerPhone.startsWith("0086")
        ? customerPhone
        : `0086${customerPhone}`;

      // 查询最近5分钟内该客户的通话记录
      // time 字段是 Unix 时间戳（秒）
      const fiveMinutesAgo = Math.floor(Date.now() / 1000) - 5 * 60;

      const telRecordQuery = `
        SELECT 
          tr.id,
          tr.record_id,
          tr.session_id,
          tr.duration,
          tr.time,
          tr.callee
        FROM Tel_Record tr
        WHERE tr.callee = ?
          AND tr.time >= ?
          AND tr.session_id IS NOT NULL
        ORDER BY tr.time DESC
        LIMIT 1
      `;

      const telRecords = await this.dataSource.query(telRecordQuery, [
        formattedPhone,
        fiveMinutesAgo,
      ]);

      if (telRecords && telRecords.length > 0) {
        const telRecord = telRecords[0];

        // 更新随访记录，关联录音信息
        const updateQuery = `
          UPDATE Followup_Record
          SET 
            recording_id = ?,
            session_id = ?,
            has_recording = 1,
            call_duration = ?
          WHERE id = ?
        `;

        await this.dataSource.query(updateQuery, [
          telRecord.record_id,
          telRecord.session_id,
          telRecord.duration || 0,
          followupRecordId,
        ]);

        this.logger.log(
          `✅ 通过电话号码成功关联录音: 随访记录ID=${followupRecordId}, 录音ID=${telRecord.record_id}, SessionID=${telRecord.session_id}, 客户电话=${formattedPhone}`
        );
      } else {
        this.logger.log(
          `未找到最近的通话记录: 客户ID=${customerId}, 电话=${formattedPhone}, 随访记录ID=${followupRecordId}`
        );
        this.logger.log(
          `提示: Tel_Record 表的数据由 TCCC webhook 异步插入，可能存在延迟。如果通话刚结束，录音数据可能还未同步。`
        );
      }
    } catch (error) {
      this.logger.error(`关联录音记录失败: ${error.message}`, error.stack);
      // 不抛出错误，避免影响主流程
    }
  }

  async remove(id: number): Promise<void> {
    const result = await this.FollowupTaskRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }
  }

  // 获取任务统计信息
  async getTasksStatistics(staffId?: number): Promise<any> {
    const queryBuilder = this.FollowupTaskRepository.createQueryBuilder("task");

    if (staffId) {
      queryBuilder.where("task.staff_id = :staffId", { staffId });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const totalToday = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .getCount();

    const completedToday = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .andWhere("task.status = :status", { status: "completed" })
      .getCount();

    const totalWeight = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .andWhere("task.status = :status", { status: "completed" })
      .select("SUM(task.weight_score)", "totalWeight")
      .getRawOne();

    return {
      totalTasks: totalToday,
      completedTasks: completedToday,
      completionRate: totalToday > 0 ? (completedToday / totalToday) * 100 : 0,
      workloadScore: totalWeight?.totalWeight || 0,
    };
  }

  // 获取任务字典统计信息
  async getDictStatistics(): Promise<any[]> {
    const queryBuilder = this.FollowupTaskRepository.createQueryBuilder("task");

    // 按dict_id分组统计
    const statistics = await queryBuilder
      .select([
        "task.dict_id as dictId",
        "COUNT(*) as totalCount",
        "SUM(CASE WHEN task.status = 'completed' THEN 1 ELSE 0 END) as completedCount",
      ])
      .groupBy("task.dict_id")
      .getRawMany();

    return statistics.map((stat) => ({
      dictId: stat.dictId,
      totalCount: parseInt(stat.totalCount),
      completedCount: parseInt(stat.completedCount),
    }));
  }

  // 批量创建随访任务
  async batchCreate(batchCreateDto: any): Promise<{
    successCount: number;
    failedCount: number;
    totalCount: number;
    message: string;
  }> {
    const {
      dictId,
      staffId,
      startDateTime,
      endDateTime,
      priority,
      contactMethod,
      notes,
      mode,
      filters,
      selectedCustomerIds,
    } = batchCreateDto;

    // 验证必填字段
    if (!dictId || !staffId || !startDateTime || !endDateTime) {
      throw new Error("必填字段不能为空");
    }

    let customerIds: number[] = [];

    if (mode === "filter") {
      // 根据筛选条件获取客户ID列表
      customerIds = await this.getCustomerIdsByFilters(filters);
    } else if (mode === "selection") {
      // 使用选中的客户ID列表
      customerIds = selectedCustomerIds || [];
    } else {
      throw new Error("无效的模式参数");
    }

    if (customerIds.length === 0) {
      return {
        successCount: 0,
        failedCount: 0,
        totalCount: 0,
        message: "没有找到符合条件的客户",
      };
    }

    let successCount = 0;
    let failedCount = 0;

    // 批量创建随访任务
    for (const customerId of customerIds) {
      try {
        // 获取客户的最新订单ID
        const latestOrderId =
          await this.getLatestOrderIdByCustomerId(customerId);

        const taskData = {
          dict_id: parseInt(dictId),
          customer_id: customerId,
          staff_id: parseInt(staffId),
          status: "pending",
          priority: priority || "medium",
          contact_method: contactMethod || "phone",
          notes: notes || "",
          startDateTime: new Date(startDateTime),
          endDateTime: new Date(endDateTime),
          order_id: latestOrderId,
          create_time: new Date(),
          update_time: new Date(),
          filter_json: mode === "filter" ? JSON.stringify(filters) : null,
        };

        await this.FollowupTaskRepository.save(taskData);
        successCount++;
      } catch (error) {
        console.error(`为客户ID ${customerId} 创建随访任务失败:`, error);
        failedCount++;
      }
    }

    return {
      successCount,
      failedCount,
      totalCount: customerIds.length,
      message: `成功创建 ${successCount} 个随访任务，失败 ${failedCount} 个`,
    };
  }

  // 根据筛选条件获取客户ID列表
  private async getCustomerIdsByFilters(filters: any): Promise<number[]> {
    // 构建查询条件
    let whereConditions = [];
    let queryParams = [];

    // 客户姓名筛选条件
    if (filters.customerName) {
      whereConditions.push("c.name LIKE ?");
      queryParams.push(`%${filters.customerName}%`);
    }

    // 客户电话筛选条件
    if (filters.customerPhone) {
      whereConditions.push("cp.Phone LIKE ?");
      queryParams.push(`%${filters.customerPhone}%`);
    }

    // 性别筛选条件
    if (filters.gender) {
      whereConditions.push("c.gender = ?");
      queryParams.push(filters.gender);
    }

    // 订单类型筛选条件
    if (filters.orderType) {
      whereConditions.push("latest_order.Order_Type = ?");
      queryParams.push(filters.orderType);
    }

    // 年龄范围筛选条件
    if (filters.minAge && filters.maxAge) {
      whereConditions.push(
        "TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= ? AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= ?"
      );
      queryParams.push(parseInt(filters.minAge), parseInt(filters.maxAge));
    }

    // 团检组织筛选条件（模糊匹配，保持与随访任务列表一致）
    if (filters.groupName) {
      const trimmedGroup = String(filters.groupName).trim();
      whereConditions.push("latest_order.Check_Group_Name LIKE ?");
      queryParams.push(`%${trimmedGroup}%`);
    }

    // 体检类型筛选条件
    if (filters.bizType) {
      whereConditions.push("latest_order.bizType LIKE ?");
      queryParams.push(`%${filters.bizType}%`);
    }

    // 体检类别筛选条件
    if (filters.subBizType) {
      whereConditions.push("latest_order.subBizType LIKE ?");
      queryParams.push(`%${filters.subBizType}%`);
    }

    // 诊断结果筛选条件 - 支持逗号分隔和or/&操作符
    if (filters.diagnosisName) {
      const diagnosisCondition = this.buildDiagnosisSearchCondition(
        filters.diagnosisName
      );
      whereConditions.push(diagnosisCondition.condition);
      queryParams.push(...diagnosisCondition.params);
    }

    // 构建体检次数筛选的子查询 - 与前端客户列表逻辑保持一致
    let examCountJoin = "";
    let latestOrderJoin = "";

    // 体检次数筛选：统计所有时间的体检次数（与前端逻辑一致）
    if (filters.examCountMin || filters.examCountMax) {
      const minCount = filters.examCountMin
        ? parseInt(filters.examCountMin)
        : 0;
      const maxCount = filters.examCountMax
        ? parseInt(filters.examCountMax)
        : Number.MAX_SAFE_INTEGER;

      examCountJoin = `
        INNER JOIN (
          SELECT Customer_ID, COUNT(DISTINCT o_count.ID) as exam_count
          FROM Orders o_count
          GROUP BY Customer_ID
          HAVING exam_count >= ? AND exam_count <= ?
        ) exam_filter ON c.ID = exam_filter.Customer_ID`;
      queryParams.push(minCount, maxCount);
    }

    // 时间范围筛选：在指定时间范围内找最新订单（与前端逻辑一致）
    if (filters.startDate && filters.endDate) {
      latestOrderJoin = `
        LEFT JOIN (
          SELECT 
            o.Customer_ID, 
            o.ID, 
            o.Order_Time, 
            o.Order_Type, 
            o.Check_Group_ID, 
            o.Check_Group_Name, 
            o.api_id,
            o.bizType,
            o.subBizType
          FROM Orders o
          INNER JOIN (
            SELECT Customer_ID, MAX(Order_Time) as max_time
            FROM Orders
            WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)
            GROUP BY Customer_ID
          ) latest_time ON o.Customer_ID = latest_time.Customer_ID AND o.Order_Time = latest_time.max_time
        ) latest_order ON c.ID = latest_order.Customer_ID`;
      queryParams.push(filters.startDate, filters.endDate);
      whereConditions.push("latest_order.Customer_ID IS NOT NULL");
    } else if (filters.endDate) {
      latestOrderJoin = `
        LEFT JOIN (
          SELECT 
            o.Customer_ID, 
            o.ID, 
            o.Order_Time, 
            o.Order_Type, 
            o.Check_Group_ID, 
            o.Check_Group_Name, 
            o.api_id,
            o.bizType,
            o.subBizType
          FROM Orders o
          INNER JOIN (
            SELECT Customer_ID, MAX(Order_Time) as max_time
            FROM Orders
            WHERE DATE(Order_Time) <= DATE(?)
            GROUP BY Customer_ID
          ) latest_time ON o.Customer_ID = latest_time.Customer_ID AND o.Order_Time = latest_time.max_time
        ) latest_order ON c.ID = latest_order.Customer_ID`;
      queryParams.push(filters.endDate);
      whereConditions.push("latest_order.Customer_ID IS NOT NULL");
    } else {
      latestOrderJoin = `
        LEFT JOIN (
          SELECT Customer_ID, MAX(Order_Time) as max_time
          FROM Orders
          GROUP BY Customer_ID
        ) latest_time ON c.ID = latest_time.Customer_ID
        LEFT JOIN Orders latest_order ON c.ID = latest_order.Customer_ID AND latest_order.Order_Time = latest_time.max_time`;
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    // 查询客户ID - 与前端客户列表逻辑保持一致
    const query = `
      SELECT DISTINCT c.ID
      FROM Customer c
      ${examCountJoin}
      LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID 
        AND cp.is_primary = 1
      ${latestOrderJoin}
      ${whereClause}
    `;

    const results = await this.FollowupTaskRepository.query(query, queryParams);
    return results.map((row) => row.ID);
  }

  // 根据客户ID获取最新订单ID
  private async getLatestOrderIdByCustomerId(
    customerId: number
  ): Promise<number | null> {
    const query = `
      SELECT ID 
      FROM Orders 
      WHERE Customer_ID = ? 
      ORDER BY Order_Time DESC 
      LIMIT 1
    `;

    const results = await this.FollowupTaskRepository.query(query, [
      customerId,
    ]);
    return results.length > 0 ? results[0].ID : null;
  }

  /**
   * 构建诊断结果搜索条件
   * 支持逗号分隔（或关系）、&符号分隔（且关系）、叹号分隔（排除）和#无异常排除操作符
   * @param diagnosisName 诊断名称搜索条件
   * @returns 包含SQL条件和参数的对象
   */
  private buildDiagnosisSearchCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    const trimmedDiagnosis = diagnosisName.trim();

    // 检查是否包含#无异常符号，排除最近一次体检中阳性指标数量为0的客户
    if (trimmedDiagnosis.includes("#无异常")) {
      const cleanQuery = trimmedDiagnosis.replace(/#无异常/g, "").trim();
      const baseCondition = cleanQuery
        ? this.buildDiagnosisSearchCondition(cleanQuery)
        : { condition: "1=1", params: [] };

      // 排除最近一次体检中阳性指标数量为0的客户
      const positiveIndicatorCondition = `EXISTS (
        SELECT 1 FROM Order_Summary os_positive 
        JOIN Summary s_positive ON os_positive.SummaryID = s_positive.ID 
        WHERE os_positive.OrderID = latest_order.ID 
        AND s_positive.diagnosisName IS NOT NULL 
        AND s_positive.diagnosisName != '' 
        AND s_positive.diagnosisName != '正常'
        AND s_positive.diagnosisName NOT LIKE '%无异常%'
        AND s_positive.diagnosisName NOT LIKE '%未见异常%'
      )`;

      if (baseCondition.condition !== "1=1") {
        return {
          condition: `(${baseCondition.condition}) AND ${positiveIndicatorCondition}`,
          params: baseCondition.params,
        };
      } else {
        return {
          condition: positiveIndicatorCondition,
          params: [],
        };
      }
    }

    // 解析包含和排除条件
    const { includeTerms, excludeTerms } =
      this.parseIncludeExcludeTerms(trimmedDiagnosis);

    const conditions: string[] = [];
    const params: string[] = [];

    // 处理包含条件
    if (includeTerms.length > 0) {
      const includeCondition = this.buildIncludeCondition(includeTerms);
      conditions.push(includeCondition.condition);
      params.push(...includeCondition.params);
    }

    // 处理排除条件
    if (excludeTerms.length > 0) {
      const excludeCondition = this.buildExcludeCondition(excludeTerms);
      conditions.push(excludeCondition.condition);
      params.push(...excludeCondition.params);
    }

    if (conditions.length === 0) {
      return { condition: "1=1", params: [] };
    }

    return {
      condition: conditions.join(" AND "),
      params,
    };
  }

  /**
   * 解析包含和排除的搜索词
   */
  private parseIncludeExcludeTerms(diagnosisName: string): {
    includeTerms: string[];
    excludeTerms: string[];
  } {
    const includeTerms: string[] = [];
    const excludeTerms: string[] = [];

    // 首先处理叹号排除逻辑
    // 将字符串按照 ! 或 ！ 分割，但保留分隔符
    const parts = diagnosisName.split(/([!！])/);

    let currentMode = "include"; // include 或 exclude
    let currentText = "";

    for (const part of parts) {
      if (part === "!" || part === "！") {
        // 处理之前累积的文本
        if (currentText.trim()) {
          this.processTermsForMode(
            currentText,
            currentMode,
            includeTerms,
            excludeTerms
          );
        }
        currentText = "";
        currentMode = "exclude";
      } else {
        currentText += part;
      }
    }

    // 处理最后剩余的文本
    if (currentText.trim()) {
      this.processTermsForMode(
        currentText,
        currentMode,
        includeTerms,
        excludeTerms
      );
    }

    return { includeTerms, excludeTerms };
  }

  /**
   * 根据模式处理搜索词
   */
  private processTermsForMode(
    text: string,
    mode: string,
    includeTerms: string[],
    excludeTerms: string[]
  ): void {
    const targetArray = mode === "include" ? includeTerms : excludeTerms;

    // 检查是否包含&符号（AND关系）
    if (text.includes("&")) {
      const terms = text
        .split("&")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
      targetArray.push(`AND:${terms.join("|")}`);
    }
    // 检查是否包含逗号（OR关系）
    else if (text.includes(",") || text.includes("，")) {
      const terms = text
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
      targetArray.push(`OR:${terms.join("|")}`);
    }
    // 单个词
    else if (text.trim()) {
      targetArray.push(text.trim());
    }
  }

  /**
   * 构建包含条件
   */
  private buildIncludeCondition(includeTerms: string[]): {
    condition: string;
    params: string[];
  } {
    const conditions: string[] = [];
    const params: string[] = [];

    for (const term of includeTerms) {
      if (term.startsWith("AND:")) {
        // AND关系：所有关键词都必须存在
        const keywords = term.substring(4).split("|");
        const andConditions = keywords.map(
          () =>
            `EXISTS (
            SELECT 1 FROM Order_Summary os_and 
            JOIN Summary s_and ON os_and.SummaryID = s_and.ID 
            WHERE os_and.OrderID = latest_order.ID 
            AND s_and.diagnosisName LIKE ?
          )`
        );
        conditions.push(`(${andConditions.join(" AND ")})`);
        params.push(...keywords.map((k) => `%${k}%`));
      } else if (term.startsWith("OR:")) {
        // OR关系：任意关键词存在即可
        const keywords = term.substring(3).split("|");
        const orConditions = keywords.map(
          () =>
            `EXISTS (
            SELECT 1 FROM Order_Summary os_or 
            JOIN Summary s_or ON os_or.SummaryID = s_or.ID 
            WHERE os_or.OrderID = latest_order.ID 
            AND s_or.diagnosisName LIKE ?
          )`
        );
        conditions.push(`(${orConditions.join(" OR ")})`);
        params.push(...keywords.map((k) => `%${k}%`));
      } else {
        // 单个关键词
        conditions.push(`EXISTS (
          SELECT 1 FROM Order_Summary os_single 
          JOIN Summary s_single ON os_single.SummaryID = s_single.ID 
          WHERE os_single.OrderID = latest_order.ID 
          AND s_single.diagnosisName LIKE ?
        )`);
        params.push(`%${term}%`);
      }
    }

    return {
      condition: conditions.length > 0 ? conditions.join(" AND ") : "1=1",
      params,
    };
  }

  /**
   * 构建排除条件
   */
  private buildExcludeCondition(excludeTerms: string[]): {
    condition: string;
    params: string[];
  } {
    const conditions: string[] = [];
    const params: string[] = [];

    for (const term of excludeTerms) {
      if (term.startsWith("AND:")) {
        // 排除AND关系：排除同时包含所有关键词的记录
        const keywords = term.substring(4).split("|");
        const andConditions = keywords.map(
          () =>
            `EXISTS (
            SELECT 1 FROM Order_Summary os_exclude_and 
            JOIN Summary s_exclude_and ON os_exclude_and.SummaryID = s_exclude_and.ID 
            WHERE os_exclude_and.OrderID = latest_order.ID 
            AND s_exclude_and.diagnosisName LIKE ?
          )`
        );
        conditions.push(`NOT (${andConditions.join(" AND ")})`);
        params.push(...keywords.map((k) => `%${k}%`));
      } else if (term.startsWith("OR:")) {
        // 排除OR关系：排除包含任意关键词的记录
        const keywords = term.substring(3).split("|");
        const orConditions = keywords.map(
          () =>
            `NOT EXISTS (
            SELECT 1 FROM Order_Summary os_exclude_or 
            JOIN Summary s_exclude_or ON os_exclude_or.SummaryID = s_exclude_or.ID 
            WHERE os_exclude_or.OrderID = latest_order.ID 
            AND s_exclude_or.diagnosisName LIKE ?
          )`
        );
        conditions.push(`(${orConditions.join(" AND ")})`);
        params.push(...keywords.map((k) => `%${k}%`));
      } else {
        // 排除单个关键词
        conditions.push(`NOT EXISTS (
          SELECT 1 FROM Order_Summary os_exclude_single 
          JOIN Summary s_exclude_single ON os_exclude_single.SummaryID = s_exclude_single.ID 
          WHERE os_exclude_single.OrderID = latest_order.ID 
          AND s_exclude_single.diagnosisName LIKE ?
        )`);
        params.push(`%${term}%`);
      }
    }

    return {
      condition: conditions.length > 0 ? conditions.join(" AND ") : "1=1",
      params,
    };
  }

  /**
   * 构建或关系条件
   */
  private buildOrCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    const keywords = diagnosisName
      .split(/\s+(?:or|OR)\s+/)
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    if (keywords.length === 0) {
      return { condition: "1=0", params: [] };
    }

    const conditions = keywords.map(
      () =>
        `EXISTS (
        SELECT 1 FROM Order_Summary os2 
        JOIN Summary s2 ON os2.SummaryID = s2.ID 
        WHERE os2.OrderID = o.ID 
        AND s2.diagnosisName LIKE ?
      )`
    );

    return {
      condition: `(${conditions.join(" OR ")})`,
      params: keywords.map((k) => `%${k}%`),
    };
  }

  /**
   * 构建且关系条件
   * 确保订单的诊断记录中同时包含所有关键词（可以在不同诊断记录中）
   */
  private buildAndCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    const keywords = diagnosisName
      .split(/\s*(?:&|AND)\s*/)
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    if (keywords.length === 0) {
      return { condition: "1=0", params: [] };
    }

    // 对于AND条件，每个关键词都需要在订单的诊断记录中找到
    const conditions = keywords.map(
      (_, index) =>
        `EXISTS (
        SELECT 1 FROM Order_Summary os${index + 2} 
        JOIN Summary s${index + 2} ON os${index + 2}.SummaryID = s${index + 2}.ID 
        WHERE os${index + 2}.OrderID = o.ID 
        AND s${index + 2}.diagnosisName LIKE ?
      )`
    );

    return {
      condition: `(${conditions.join(" AND ")})`,
      params: keywords.map((k) => `%${k}%`),
    };
  }

  /**
   * 构建逗号分隔条件（默认为且关系）
   * 确保订单的诊断记录中同时包含所有关键词（可以在不同诊断记录中）
   */
  private buildCommaSeparatedCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    const keywords = diagnosisName
      .split(/[,，]/)
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    if (keywords.length === 0) {
      return { condition: "1=0", params: [] };
    }

    const conditions = keywords.map(
      () =>
        `EXISTS (
        SELECT 1 FROM Order_Summary os2 
        JOIN Summary s2 ON os2.SummaryID = s2.ID 
        WHERE os2.OrderID = o.ID 
        AND s2.diagnosisName LIKE ?
      )`
    );

    return {
      condition: `(${conditions.join(" OR ")})`,
      params: keywords.map((k) => `%${k}%`),
    };
  }

  /**
   * 构建单个关键词条件
   */
  private buildSingleCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    return {
      condition: `EXISTS (
        SELECT 1 FROM Order_Summary os2 
        JOIN Summary s2 ON os2.SummaryID = s2.ID 
        WHERE os2.OrderID = o.ID 
        AND s2.diagnosisName LIKE ?
      )`,
      params: [`%${diagnosisName}%`],
    };
  }

  /**
   * 批量分配任务给健管师
   * @param batchAssignDto 批量分配DTO
   * @returns 更新结果
   */
  async batchAssign(batchAssignDto: BatchAssignDto): Promise<{
    updated: number;
    message: string;
  }> {
    const { task_ids, staff_id, staff_name } = batchAssignDto;

    this.logger.log(
      `开始批量分配任务，任务数量: ${task_ids.length}，健管师ID: ${staff_id}`
    );

    try {
      // 批量更新任务的staff_id
      const result = await this.FollowupTaskRepository.createQueryBuilder()
        .update(FollowupTask)
        .set({
          staff_id: staff_id,
          update_time: new Date(),
        })
        .where("id IN (:...ids)", { ids: task_ids })
        .execute();

      const updatedCount = result.affected || 0;

      this.logger.log(`批量分配完成，更新了 ${updatedCount} 个任务`);

      return {
        updated: updatedCount,
        message: `成功分配 ${updatedCount} 个任务${staff_name ? `给 ${staff_name}` : ""}`,
      };
    } catch (error) {
      this.logger.error(`批量分配任务失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 批量分配任务V2 - 支持将不同任务分配给不同健管师
   * @param assignments 任务分配列表
   * @returns 更新结果
   */
  async batchAssignV2(
    assignments: Array<{ task_id: number; staff_id: number }>
  ): Promise<{
    updated: number;
    message: string;
  }> {
    this.logger.log(`开始批量分配任务V2，任务数量: ${assignments.length}`);

    try {
      // 使用事务批量更新
      let updatedCount = 0;

      // 按健管师分组任务，减少数据库操作次数
      const tasksByStaff = new Map<number, number[]>();

      assignments.forEach(({ task_id, staff_id }) => {
        if (!tasksByStaff.has(staff_id)) {
          tasksByStaff.set(staff_id, []);
        }
        tasksByStaff.get(staff_id).push(task_id);
      });

      // 按健管师批量更新
      for (const [staff_id, task_ids] of tasksByStaff.entries()) {
        const result = await this.FollowupTaskRepository.createQueryBuilder()
          .update(FollowupTask)
          .set({
            staff_id: staff_id,
            update_time: new Date(),
          })
          .where("id IN (:...ids)", { ids: task_ids })
          .execute();

        updatedCount += result.affected || 0;
        this.logger.log(
          `已将 ${result.affected || 0} 个任务分配给健管师 ${staff_id}`
        );
      }

      this.logger.log(`批量分配V2完成，共更新了 ${updatedCount} 个任务`);

      return {
        updated: updatedCount,
        message: `成功分配 ${updatedCount} 个任务给 ${tasksByStaff.size} 个健管师`,
      };
    } catch (error) {
      this.logger.error(`批量分配任务V2失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 批量取消任务分配
   * @param task_ids 任务ID列表
   * @returns 更新结果
   */
  async batchUnassign(task_ids: number[]): Promise<{
    updated: number;
    message: string;
  }> {
    this.logger.log(`开始批量取消任务分配，任务数量: ${task_ids.length}`);

    try {
      // 批量将staff_id设置为NULL
      const result = await this.FollowupTaskRepository.createQueryBuilder()
        .update(FollowupTask)
        .set({
          staff_id: null,
          update_time: new Date(),
        })
        .where("id IN (:...ids)", { ids: task_ids })
        .execute();

      const updatedCount = result.affected || 0;

      this.logger.log(`批量取消分配完成，更新了 ${updatedCount} 个任务`);

      return {
        updated: updatedCount,
        message: `成功取消 ${updatedCount} 个任务的分配`,
      };
    } catch (error) {
      this.logger.error(`批量取消任务分配失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取分类统计数据
   * 按日期和任务类型分组统计任务数量
   */
  async getCategoriesStatistics(
    filterDto: FollowupTaskStatisticsDto
  ): Promise<FollowupTaskStatisticsResultDto> {
    this.logger.log("开始获取分类统计数据");

    try {
      // 构建WHERE条件
      const whereConditions = [];
      const queryParams = [];

      // 时间范围筛选
      if (filterDto.startDateTime) {
        const startDate = new Date(filterDto.startDateTime);
        whereConditions.push("DATE(t.startDateTime) >= DATE(?)");
        queryParams.push(startDate);
      }

      if (filterDto.endDateTime) {
        const endDate = new Date(filterDto.endDateTime);
        whereConditions.push("DATE(t.startDateTime) <= DATE(?)");
        queryParams.push(endDate);
      }

      // 任务状态筛选（支持单值或数组），将 in_progress 规范为 processing
      if (filterDto.status) {
        if (Array.isArray(filterDto.status)) {
          const mappedStatuses = filterDto.status
            .filter((s) => s)
            .map((s) => (s === "in_progress" ? "processing" : s));
          const uniqueStatuses = Array.from(new Set(mappedStatuses));
          if (uniqueStatuses.length > 0) {
            const placeholders = uniqueStatuses.map(() => "?").join(", ");
            whereConditions.push(`t.status IN (${placeholders})`);
            queryParams.push(...uniqueStatuses);
          }
        } else {
          const statusValue =
            filterDto.status === "in_progress"
              ? "processing"
              : filterDto.status;
          whereConditions.push("t.status = ?");
          queryParams.push(statusValue);
        }
      }

      // 任务类型筛选（支持单值或数组）
      if (filterDto.taskType) {
        if (Array.isArray(filterDto.taskType)) {
          const types = filterDto.taskType
            .map((t) => parseInt(String(t)))
            .filter((t) => !isNaN(t));
          if (types.length > 0) {
            const placeholders = types.map(() => "?").join(", ");
            whereConditions.push(`t.dict_id IN (${placeholders})`);
            queryParams.push(...types);
          }
        } else {
          whereConditions.push("t.dict_id = ?");
          queryParams.push(filterDto.taskType);
        }
      }

      // 健管师筛选
      if (filterDto.staffId) {
        whereConditions.push("t.staff_id = ?");
        queryParams.push(filterDto.staffId);
      }

      // 院区筛选
      if (filterDto.groupId) {
        whereConditions.push("t.group_id = ?");
        queryParams.push(filterDto.groupId);
      }

      // 客户姓名筛选
      if (filterDto.customerName) {
        whereConditions.push("c.name LIKE ?");
        queryParams.push(`%${filterDto.customerName}%`);
      }

      // 客户手机号筛选
      if (filterDto.customerPhone) {
        whereConditions.push(
          "EXISTS (SELECT 1 FROM Customer_Phone cp WHERE cp.Customer_ID = t.customer_id AND cp.Phone LIKE ?)"
        );
        queryParams.push(`%${filterDto.customerPhone}%`);
      }

      // 体检类型筛选
      if (filterDto.bizType) {
        whereConditions.push("o.bizType LIKE ?");
        queryParams.push(`%${filterDto.bizType}%`);
      }

      // 体检类别筛选
      if (filterDto.subBizType) {
        whereConditions.push("o.subBizType LIKE ?");
        queryParams.push(`%${filterDto.subBizType}%`);
      }

      // 团检单位名称筛选（模糊匹配，用于统计接口，与列表保持一致）
      if (filterDto.groupName) {
        const trimmedGroupName = String(filterDto.groupName).trim();
        const likePattern = `%${trimmedGroupName}%`;
        whereConditions.push(
          "(o.Check_Group_Name LIKE ? OR recent_groups.group1 LIKE ? OR recent_groups.group2 LIKE ?)"
        );
        queryParams.push(likePattern, likePattern, likePattern);
      }

      // AB类筛选：仅展示 AB 类任务类型，并要求订单存在对应分类的判定数据
      const abnormalClassValues = this.normalizeAbnormalClass(filterDto.abnormalClass);
      if (abnormalClassValues.length > 0) {
        const abDictCodeRows = await this.FollowupTaskRepository.query(
          `SELECT config_value FROM System_Config WHERE config_key = 'followup.ab_task_dict_code' AND is_enable = 1 LIMIT 1`
        );
        const abDictCode = abDictCodeRows?.[0]?.config_value || 'critical_abnormal_followup';
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Followup_Task_Dict ftd2
          WHERE ftd2.id = t.dict_id AND ftd2.code = ?
        )`);
        queryParams.push(abDictCode);
        const placeholders = abnormalClassValues.map(() => "?").join(", ");
        whereConditions.push(`EXISTS (
          SELECT 1 FROM abnormal_classification_batch acb
          WHERE acb.customer_id = t.customer_id
          AND acb.order_id = t.order_id
          AND acb.classification_type IN (${placeholders})
        )`);
        queryParams.push(...abnormalClassValues);
      }

      const whereClause =
        whereConditions.length > 0
          ? "WHERE " + whereConditions.join(" AND ")
          : "";

      // 使用SQL聚合查询按日期和任务类型分组统计
      // 注意：需要 JOIN Customer 表才能使用客户姓名筛选
      const statisticsQuery = `
        SELECT 
          DATE(t.startDateTime) as date,
          t.dict_id as dictId,
          d.name as dictName,
          d.code as dictCode,
          d.category as dictCategory,
          d.icon as dictIcon,
          d.color as dictColor,
          d.sort_order as dictSortOrder,
          COUNT(*) as totalCount,
          SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completedCount
      FROM Followup_Task t
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      LEFT JOIN Customer c ON t.customer_id = c.ID
      LEFT JOIN Orders o ON t.order_id = o.ID
      LEFT JOIN (
        SELECT
          Customer_ID,
          MAX(CASE WHEN rn = 1 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group1,
          MAX(CASE WHEN rn = 2 AND COALESCE(Check_Group_Name,'') <> '' THEN Check_Group_Name END) AS group2
        FROM (
          SELECT o2.Customer_ID, o2.Check_Group_Name,
                 ROW_NUMBER() OVER (PARTITION BY o2.Customer_ID ORDER BY o2.Order_Time DESC, o2.ID DESC) as rn
          FROM Orders o2
        ) t_recent
        WHERE rn <= 2
        GROUP BY Customer_ID
      ) recent_groups ON recent_groups.Customer_ID = c.ID
      ${whereClause}
        GROUP BY DATE(t.startDateTime), t.dict_id, d.name, d.code, d.category, d.icon, d.color, d.sort_order
        ORDER BY DATE(t.startDateTime) DESC, d.sort_order ASC
      `;

      const statisticsResult = await this.FollowupTaskRepository.query(
        statisticsQuery,
        queryParams
      );

      // 转换结果格式并生成日期显示文本
      const categories: CategoryStatisticsDto[] = statisticsResult.map(
        (row) => {
          const date = new Date(row.date);
          const dateDisplay = this.formatDateDisplay(date);

          // 计算该日期的开始和结束时间（当天的范围）
          const startDateTime = new Date(date);
          startDateTime.setHours(0, 0, 0, 0);

          const endDateTime = new Date(date);
          endDateTime.setHours(23, 59, 59, 999);

          const totalCount = parseInt(row.totalCount) || 0;
          const completedCount = parseInt(row.completedCount) || 0;
          const completionPercentage =
            totalCount > 0
              ? Math.round((completedCount / totalCount) * 100)
              : 0;

          return {
            date: this.formatDateKey(date),
            dateDisplay,
            dictId: row.dictId,
            dictName: row.dictName || `类型${row.dictId}`,
            dictCode: row.dictCode || "",
            dictCategory: row.dictCategory || "其他",
            dictIcon: row.dictIcon || "fas fa-tasks",
            dictColor: row.dictColor || "#007bff",
            dictSortOrder: row.dictSortOrder || 0,
            totalCount,
            completedCount,
            completionPercentage,
            startDateTime: startDateTime.toISOString(),
            endDateTime: endDateTime.toISOString(),
          };
        }
      );

      // 计算汇总信息
      const summary = {
        totalCategories: categories.length,
        totalTasks: categories.reduce((sum, cat) => sum + cat.totalCount, 0),
        totalCompleted: categories.reduce(
          (sum, cat) => sum + cat.completedCount,
          0
        ),
      };

      this.logger.log(`分类统计完成，共 ${categories.length} 个分类`);

      return {
        categories,
        summary,
      };
    } catch (error) {
      this.logger.error(`获取分类统计数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 格式化日期键（YYYY-MM-DD格式）
   */
  private formatDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * 格式化日期显示文本（如"2025年11月4日 周二"）
   */
  private formatDateDisplay(date: Date): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.round(
      (taskDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff === 0) {
      return "今天";
    } else if (daysDiff === 1) {
      return "明天";
    } else if (daysDiff === -1) {
      return "昨天";
    } else {
      const year = taskDate.getFullYear();
      const month = taskDate.getMonth() + 1;
      const day = taskDate.getDate();
      const weekDay = ["日", "一", "二", "三", "四", "五", "六"][
        taskDate.getDay()
      ];
      return `${year}年${month}月${day}日 周${weekDay}`;
    }
  }

  /**
   * 检查合并任务的优先级问题（不修复，仅查看）
   * 查找那些有多个来源（发生过合并）但 dict_id 不是最高优先级的任务
   */
  async checkMergedTaskPriority(): Promise<{
    totalMergedTasks: number;
    inconsistentCount: number;
    details: any[];
  }> {
    this.logger.log('开始检查合并任务的优先级问题...');

    try {
      // 查询所有有多个来源的任务（即发生过合并的任务）
      const query = `
        SELECT 
          ft.id AS task_id,
          ft.customer_id,
          ft.dict_id AS current_dict_id,
          ftd.name AS current_dict_name,
          ftd.code AS current_dict_code,
          COALESCE(ftd.merge_priority, 0) AS current_priority,
          COUNT(fts.id) AS source_count,
          GROUP_CONCAT(fts.task_dict_code ORDER BY fts.create_time SEPARATOR ', ') AS source_codes,
          GROUP_CONCAT(fts.task_dict_name ORDER BY fts.create_time SEPARATOR ', ') AS source_names,
          GROUP_CONCAT(CONCAT(fts.task_dict_code, ':', fts.task_dict_name) ORDER BY fts.create_time SEPARATOR ' | ') AS source_details
        FROM Followup_Task ft
        INNER JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
        INNER JOIN Followup_Task_Source fts ON ft.id = fts.task_id
        WHERE ft.notes IS NOT NULL 
          AND ft.notes LIKE '%data-priority%'
        GROUP BY ft.id, ft.customer_id, ft.dict_id, ftd.name, ftd.code, COALESCE(ftd.merge_priority, 0)
        HAVING source_count > 1
        ORDER BY ft.create_time DESC
      `;

      const mergedTasks = await this.FollowupTaskRepository.query(query);
      this.logger.log(`找到 ${mergedTasks.length} 个合并任务`);

      const inconsistentTasks = [];

      // 对每个合并任务，检查其来源中是否有更高优先级的任务类型
      for (const task of mergedTasks) {
        // 获取该任务所有来源的任务类型及其优先级
        // 排序规则：merge_priority 从大到小，NULL 视为 0（最低优先级）
        const sourcesQuery = `
          SELECT DISTINCT
            fts.task_dict_code,
            fts.task_dict_name,
            COALESCE(ftd.merge_priority, 0) AS merge_priority
          FROM Followup_Task_Source fts
          LEFT JOIN Followup_Task_Dict ftd ON fts.task_dict_code COLLATE utf8mb4_unicode_ci = ftd.code COLLATE utf8mb4_unicode_ci
          WHERE fts.task_id = ?
          ORDER BY COALESCE(ftd.merge_priority, 0) DESC
        `;

        const sources = await this.FollowupTaskRepository.query(sourcesQuery, [
          task.task_id,
        ]);

        // 找出最高优先级（排序后第一个就是最高优先级）
        // 注意：merge_priority 已经通过 COALESCE 转换，NULL 变成了 0
        const highestPrioritySource = sources[0];
        const highestPriority = parseInt(highestPrioritySource?.merge_priority) || 0;
        const currentPriority = parseInt(task.current_priority) || 0;

        // 如果当前任务的优先级不是最高的，说明存在问题
        if (highestPriority > currentPriority) {
          inconsistentTasks.push({
            taskId: task.task_id,
            customerId: task.customer_id,
            currentDictId: task.current_dict_id,
            currentDictName: task.current_dict_name,
            currentDictCode: task.current_dict_code,
            currentPriority: currentPriority,
            highestPriorityDictCode: highestPrioritySource.task_dict_code,
            highestPriorityDictName: highestPrioritySource.task_dict_name,
            highestPriority: highestPriority,
            sourceCount: task.source_count,
            sources: sources.map(s => ({
              code: s.task_dict_code,
              name: s.task_dict_name,
              priority: parseInt(s.merge_priority) || 0,
            })),
          });
        }
      }

      this.logger.log(
        `检查完成：总合并任务数=${mergedTasks.length}，优先级不一致=${inconsistentTasks.length}`
      );

      return {
        totalMergedTasks: mergedTasks.length,
        inconsistentCount: inconsistentTasks.length,
        details: inconsistentTasks,
      };
    } catch (error) {
      this.logger.error(`检查合并任务优先级失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 修复合并任务的优先级
   * 将 dict_id 更新为来源中最高优先级的任务类型
   * 同时会重新排序备注，确保高优先级的备注显示在前面
   */
  async fixMergedTaskPriority(): Promise<{
    checkedCount: number;
    fixedCount: number;
    details: any[];
  }> {
    this.logger.log('开始修复合并任务的优先级...');

    try {
      // 先检查有哪些任务需要修复
      const checkResult = await this.checkMergedTaskPriority();

      if (checkResult.inconsistentCount === 0) {
        this.logger.log('没有需要修复的任务');
        return {
          checkedCount: checkResult.totalMergedTasks,
          fixedCount: 0,
          details: [],
        };
      }

      const fixedDetails = [];

      // 逐个修复
      for (const task of checkResult.details) {
        try {
          // 查找最高优先级的任务字典
          const highestDictQuery = `
            SELECT id, code, name, merge_priority
            FROM Followup_Task_Dict
            WHERE code = ?
            LIMIT 1
          `;

          const highestDictResult = await this.FollowupTaskRepository.query(
            highestDictQuery,
            [task.highestPriorityDictCode]
          );

          if (!highestDictResult || highestDictResult.length === 0) {
            this.logger.warn(
              `未找到任务类型: ${task.highestPriorityDictCode}，跳过任务 ${task.taskId}`
            );
            continue;
          }

          const highestDict = highestDictResult[0];

          // 确保 merge_priority 是有效的数字
          const mergePriority = parseInt(highestDict.merge_priority) || 0;

          // 更新任务的 dict_id 和 weight_score
          const updateQuery = `
            UPDATE Followup_Task
            SET 
              dict_id = ?,
              weight_score = ?,
              update_time = NOW()
            WHERE id = ?
          `;

          await this.FollowupTaskRepository.query(updateQuery, [
            highestDict.id,
            mergePriority,
            task.taskId,
          ]);

          // 重新排序备注（如果有备注的话）
          await this.resortTaskNotes(task.taskId);

          fixedDetails.push({
            taskId: task.taskId,
            customerId: task.customerId,
            oldDictId: task.currentDictId,
            oldDictName: task.currentDictName,
            oldPriority: task.currentPriority,
            newDictId: highestDict.id,
            newDictName: highestDict.name,
            newPriority: highestDict.merge_priority,
            sourceCount: task.sourceCount,
          });

          this.logger.log(
            `✅ 修复任务 ${task.taskId}: ${task.currentDictName}(${task.currentPriority}) -> ${highestDict.name}(${highestDict.merge_priority})`
          );
        } catch (error) {
          this.logger.error(
            `修复任务 ${task.taskId} 失败: ${error.message}`,
            error.stack
          );
        }
      }

      this.logger.log(
        `修复完成：检查了 ${checkResult.totalMergedTasks} 个合并任务，修复了 ${fixedDetails.length} 个`
      );

      return {
        checkedCount: checkResult.totalMergedTasks,
        fixedCount: fixedDetails.length,
        details: fixedDetails,
      };
    } catch (error) {
      this.logger.error(`修复合并任务优先级失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 重新排序任务的备注，按 merge_priority 从高到低排序
   * @param taskId 任务ID
   */
  private async resortTaskNotes(taskId: number): Promise<void> {
    try {
      // 获取任务及其备注
      const task = await this.FollowupTaskRepository.findOne({
        where: { id: taskId },
      });

      if (!task || !task.notes || !task.notes.includes('data-priority')) {
        return; // 没有备注或没有新格式备注，跳过
      }

      // 解析备注块
      const noteBlockRegex = /<div\s+data-priority="(\d+)"[^>]*>[\s\S]*?<\/div>\s*<\/div>/g;
      const blocks: Array<{ priority: number; html: string }> = [];
      let match;

      while ((match = noteBlockRegex.exec(task.notes)) !== null) {
        blocks.push({
          priority: parseInt(match[1], 10),
          html: match[0],
        });
      }

      if (blocks.length <= 1) {
        return; // 只有一个或没有备注块，无需排序
      }

      // 按优先级从高到低排序
      blocks.sort((a, b) => b.priority - a.priority);

      // 重新组合备注
      const sortedNotes = blocks.map(b => b.html).join('\n');

      // 更新任务备注
      await this.FollowupTaskRepository.update(taskId, {
        notes: sortedNotes,
        update_time: new Date(),
      });

      this.logger.debug(`任务 ${taskId} 的备注已重新排序`);
    } catch (error) {
      this.logger.error(
        `重新排序任务 ${taskId} 的备注失败: ${error.message}`,
        error.stack
      );
      // 不抛出错误，避免影响主流程
    }
  }

  /**
   * 为包含 AB 类异常的客户创建或合并重要异常结果随访任务（Web API 版）
   *
   * 逻辑：
   * 1. 从 System_Config 读取功能开关与 AB 类任务 dict code
   * 2. 按 merge_priority 将 AB 类任务合并到同日已有任务，或新建任务
   * 3. 支持指定 orderId 处理单条，或不传全量扫描
   */
  async generateABClassTasks(orderId?: number): Promise<{
    success: boolean;
    processed: number;
    created: number;
    merged: number;
    skipped: number;
    details: Array<{ customerId: number; customerName: string; orderId: number; action: string; taskId: number }>;
  }> {
    // ── 读系统配置 ────────────────────────────────────────────────────
    const enableRows = await this.dataSource.query<{ config_value: string }[]>(
      `SELECT config_value FROM System_Config WHERE config_key = 'followup.enable_ab_classification' AND is_enable = 1 LIMIT 1`,
    );
    const isEnabled = enableRows.length > 0
      ? (enableRows[0].config_value !== 'false' && enableRows[0].config_value !== '0')
      : true;

    if (!isEnabled) {
      this.logger.warn('AB类异常判定功能已禁用（System_Config: followup.enable_ab_classification=false）');
      return { success: false, processed: 0, created: 0, merged: 0, skipped: 0, details: [] };
    }

    const codeRows = await this.dataSource.query<{ config_value: string }[]>(
      `SELECT config_value FROM System_Config WHERE config_key = 'followup.ab_task_dict_code' AND is_enable = 1 LIMIT 1`,
    );
    const abDictCode = (codeRows.length > 0 && codeRows[0].config_value)
      ? codeRows[0].config_value.trim()
      : 'critical_abnormal_followup';

    const dictRows = await this.dataSource.query<{
      id: number; code: string; name: string; merge_priority: number; weight_score: number;
    }[]>(
      `SELECT id, code, name, COALESCE(merge_priority,0) AS merge_priority, COALESCE(weight_score,10) AS weight_score
       FROM Followup_Task_Dict WHERE code = ? AND is_active = 1 LIMIT 1`,
      [abDictCode],
    );

    if (dictRows.length === 0) {
      throw new Error(`Followup_Task_Dict 中未找到 code='${abDictCode}'，请检查系统配置 followup.ab_task_dict_code`);
    }

    const abDict = dictRows[0];

    // ── 查询待处理记录 ────────────────────────────────────────────────
    const params: unknown[] = [abDict.id];
    const orderFilter = orderId ? 'AND acb.order_id = ?' : '';
    if (orderId) params.push(orderId);

    const records = await this.dataSource.query<{
      customer_id: number; order_id: number; Order_Time: Date; customer_name: string; ab_types: string;
    }[]>(`
      SELECT DISTINCT
        acb.customer_id, acb.order_id, o.Order_Time,
        c.name AS customer_name,
        GROUP_CONCAT(DISTINCT acb.classification_type ORDER BY acb.classification_type) AS ab_types
      FROM abnormal_classification_batch acb
      LEFT JOIN Orders o ON acb.order_id = o.ID
      LEFT JOIN Customer c ON acb.customer_id = c.ID
      WHERE acb.classification_type IN ('A','B')
      ${orderFilter}
      AND NOT EXISTS (
        SELECT 1 FROM Followup_Task ft WHERE ft.customer_id = acb.customer_id
        AND ft.order_id = acb.order_id AND ft.dict_id = ?
      )
      GROUP BY acb.customer_id, acb.order_id, o.Order_Time, c.name
      ORDER BY o.Order_Time DESC
    `, [...(orderId ? [orderId] : []), abDict.id]);

    let created = 0;
    let merged = 0;
    const details: Array<{ customerId: number; customerName: string; orderId: number; action: string; taskId: number }> = [];

    for (const record of records) {
      try {
        const orderDate = new Date(record.Order_Time);
        const dayStart = new Date(orderDate); dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(orderDate); dayEnd.setHours(23, 59, 59, 0);
        const notes = `系统自动创建 - 包含${record.ab_types}类重要异常结果`;

        // 查找同一订单下 startDateTime 最早的待处理/处理中任务（排除 AB 类自身）
        // 不限制日期范围，因为任务日期可能与 Order_Time 相差一天
        const existingTasks = await this.dataSource.query<{
          id: number; dict_id: number; dict_code: string; dict_name: string;
          merge_priority: number; status: string; current_notes: string;
        }[]>(`
          SELECT ft.id, ft.dict_id, ftd.code AS dict_code, ftd.name AS dict_name,
            COALESCE(ftd.merge_priority,0) AS merge_priority, ft.status, ft.notes AS current_notes
          FROM Followup_Task ft
          INNER JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
          WHERE ft.customer_id = ? AND ft.order_id = ?
            AND ft.status IN ('pending','processing')
            AND ftd.code != ?
          ORDER BY ft.startDateTime ASC, COALESCE(ftd.merge_priority,0) DESC LIMIT 1
        `, [record.customer_id, record.order_id, abDictCode]);

        if (existingTasks.length > 0) {
          const existing = existingTasks[0];
          const borderColor = '#dc3545';
          const newNote = `<div data-priority="${abDict.merge_priority}" data-task-name="${abDict.name}" style="margin-top:4px;padding:4px 8px;background:#f8f9fa;border-left:3px solid ${borderColor};border-radius:2px;font-size:13px;"><div style="font-weight:bold;color:#495057;">${abDict.name}</div><div style="margin-top:2px;color:#212529;">${notes}</div></div>`;
          const mergedNotes = existing.current_notes ? existing.current_notes + newNote : newNote;

          if (Number(abDict.merge_priority) > Number(existing.merge_priority)) {
            await this.dataSource.query(
              `UPDATE Followup_Task SET dict_id=?, weight_score=?, notes=?, update_time=NOW() WHERE id=?`,
              [abDict.id, abDict.weight_score, mergedNotes, existing.id],
            );
          } else {
            await this.dataSource.query(
              `UPDATE Followup_Task SET notes=?, update_time=NOW() WHERE id=?`,
              [mergedNotes, existing.id],
            );
          }
          await this.dataSource.query(
            `INSERT INTO Followup_Task_Source (task_id,trigger_type,task_dict_code,task_dict_name,description,create_time) VALUES (?,?,?,?,?,NOW())`,
            [existing.id, 'API_MERGE', abDict.code, abDict.name, `API合并-包含${record.ab_types}类重要异常结果(订单:${record.order_id})`],
          );
          merged++;
          details.push({ customerId: record.customer_id, customerName: record.customer_name, orderId: record.order_id, action: `合并到任务${existing.id}(${existing.dict_name})`, taskId: existing.id });
        } else {
          const result = await this.dataSource.query<{ insertId: number }[]>(
            `INSERT INTO Followup_Task (dict_id,customer_id,order_id,status,priority,contact_method,notes,startDateTime,endDateTime,weight_score,create_time,update_time) VALUES (?,?,?,'pending','high','phone',?,?,?,?,NOW(),NOW())`,
            [abDict.id, record.customer_id, record.order_id, notes, dayStart, dayEnd, abDict.weight_score],
          );
          const newTaskId = result[0]?.insertId || 0;
          await this.dataSource.query(
            `INSERT INTO Followup_Task_Source (task_id,trigger_type,task_dict_code,task_dict_name,description,create_time) VALUES (?,?,?,?,?,NOW())`,
            [newTaskId, 'API_CREATE', abDict.code, abDict.name, `API创建-包含${record.ab_types}类重要异常结果(订单:${record.order_id})`],
          );
          created++;
          details.push({ customerId: record.customer_id, customerName: record.customer_name, orderId: record.order_id, action: '新建任务', taskId: newTaskId });
        }

        // 同步 AB 类异常到转诊原因
        await this.syncABReferralReasonsByOrderId(record.order_id);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        this.logger.error(`处理客户 ${record.customer_name}(${record.customer_id}) 失败: ${msg}`);
      }
    }

    return {
      success: true,
      processed: records.length,
      created,
      merged,
      skipped: 0,
      details,
    };
  }

  /**
   * 为单个订单同步 AB 类异常到转诊原因（幂等，已存在则跳过）
   */
  private async syncABReferralReasonsByOrderId(orderId: number): Promise<void> {
    const existsRows = await this.dataSource.query<{ cnt: number }[]>(
      `SELECT COUNT(*) AS cnt FROM referral_reason_analysis WHERE order_id = ? AND source = 'ab_classification'`,
      [orderId],
    );
    if (existsRows[0]?.cnt > 0) {
      return;
    }
    const items = await this.dataSource.query<{
      classification_type: string;
      exam_category: string;
      item_name: string;
      result: string;
      reason: string;
    }[]>(`
      SELECT acb.classification_type, acb.exam_category,
             aci.item_name, aci.result, aci.reason
      FROM abnormal_classification_batch acb
      INNER JOIN abnormal_classification_item aci ON aci.batch_id = acb.id
      WHERE acb.order_id = ?
      ORDER BY acb.classification_type ASC, acb.exam_category ASC
    `, [orderId]);
    if (items.length === 0) {
      return;
    }
    const values = items.map((item) => {
      const severity = item.classification_type === 'A' ? 'high' : 'medium';
      const categoryLabel = item.exam_category === 'lab' ? '检验' : '影像';
      const reasonDesc = `【${item.classification_type}类${categoryLabel}异常】${item.item_name}：${item.result}`;
      return [orderId, 'ab_classification', severity, item.item_name, item.result, reasonDesc, item.reason || null];
    });
    for (const v of values) {
      await this.dataSource.query(
        `INSERT INTO referral_reason_analysis (order_id, source, severity, health_indicator_type, health_indicator_value, reason_description, suggestion, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        v,
      );
    }
  }

  /**
   * 为所有已有 AB 类判定数据的订单补录转诊原因（幂等，已存在则跳过）
   */
  async syncAllABReferralReasons(): Promise<{ synced: number; skipped: number }> {
    const orders = await this.dataSource.query<{ order_id: number }[]>(
      `SELECT DISTINCT order_id FROM abnormal_classification_batch`,
    );
    let synced = 0;
    let skipped = 0;
    for (const row of orders) {
      const existsRows = await this.dataSource.query<{ cnt: number }[]>(
        `SELECT COUNT(*) AS cnt FROM referral_reason_analysis WHERE order_id = ? AND source = 'ab_classification'`,
        [row.order_id],
      );
      if (existsRows[0]?.cnt > 0) {
        skipped++;
        continue;
      }
      await this.syncABReferralReasonsByOrderId(row.order_id);
      synced++;
    }
    return { synced, skipped };
  }
}
