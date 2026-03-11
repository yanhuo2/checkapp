import { Injectable, Logger, Inject, forwardRef } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Connection, In } from "typeorm";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { Order } from "./entities/order.entity";
import { PaginatedResponseDto } from "./dto/pagination.dto";
import { SummaryAiDify } from "./entities/summary_aidify.entity";
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import { DifyApiService } from "../dify/dify-api.service";
import { HealthRecordService } from "../health-record/health-record.service";
import { AiScriptService } from "../ai-script/services/ai-script.service";
import { TimeRangeQueryDto } from "./dto/time-range-query.dto";
import {
  JOB_TYPES,
  QUEUE_CONFIG,
  getQueueNames,
} from "../common/queue/queue.constants";
import { HealthRecordProcessJob } from "./processors/health-record.processor";

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 15 * 60 * 1000; // 15分钟缓存

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(SummaryAiDify)
    private readonly summaryAiDifyRepository: Repository<SummaryAiDify>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    private readonly connection: Connection,
    private readonly difyApiService: DifyApiService,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => HealthRecordService))
    private readonly healthRecordService: HealthRecordService,
    @Inject(forwardRef(() => AiScriptService))
    private readonly aiScriptService: AiScriptService,
    @InjectQueue(getQueueNames().HEALTH_RECORD_PROCESSING)
    private readonly healthRecordQueue: Queue<HealthRecordProcessJob>
  ) {}

  async create(order: Partial<Order>): Promise<Order> {
    const newOrder = this.orderRepository.create(order);
    return this.orderRepository.save(newOrder);
  }

  /**
   * 根据客户ID获取最新订单信息
   * @param customerId 客户ID
   * @returns 最新的订单信息
   */
  async getLatestOrderByCustomerId(customerId: number): Promise<Order> {
    const order = await this.orderRepository
      .createQueryBuilder("order")
      .where("order.Customer_ID = :customerId", { customerId })
      .orderBy("order.Order_Time", "DESC")
      .getOne();

    if (!order) {
      throw new Error(`未找到客户ID为 ${customerId} 的订单记录`);
    }

    return order;
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find();
  }

  async findOne(id: number): Promise<Order | null> {
    return this.orderRepository.findOneBy({ ID: id });
  }

  async update(id: number, order: Partial<Order>): Promise<Order> {
    await this.orderRepository.update(id, order);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.orderRepository.delete(id);
  }

  async getOrdersByDate(
    startDate: string,
    endDate: string,
    moduleId?: string,
    doctorId?: string,
    customerName?: string,
    customerPhone?: string,
    orderType?: string,
    groupName?: string,
    diagnosisName?: string,
    gender?: string,
    minAge?: string,
    maxAge?: string,
    hospitalName?: string,
    followupStatus?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      const startTime = Date.now();
      this.logger.log(
        `开始查询订单，诊断名称: ${diagnosisName}, 时间范围: ${startDate || "不限"} - ${endDate}`
      );

      // 创建基础查询构建器
      let queryBuilder = this.orderRepository
        .createQueryBuilder("o")
        .leftJoin("Customer", "c", "o.Customer_ID = c.ID")
        .leftJoin("Customer_Phone", "cp", "c.ID = cp.Customer_ID")
        .leftJoin("Hospital_System_Api", "hsa", "o.api_id = hsa.ID");

      // 添加诊断名称关联查询
      if (diagnosisName) {
        queryBuilder = queryBuilder
          .leftJoin("Order_Summary", "os", "os.OrderID = o.ID")
          .leftJoin("Summary", "s", "os.SummaryID = s.ID");
      }

      // 添加随访状态关联查询 - 使用 Followup_Task 和 Followup_Record
      if (followupStatus) {
        queryBuilder = queryBuilder
          .leftJoin("Followup_Task", "ft", "ft.customer_id = o.Customer_ID")
          .leftJoin("Followup_Record", "fr", "fr.task_id = ft.id");
      }

      // 添加基本时间筛选条件
      if (startDate) {
        queryBuilder = queryBuilder.where(
          "DATE(o.Order_Time) BETWEEN DATE(:startDate) AND DATE(:endDate)",
          {
            startDate,
            endDate,
          }
        );
      } else {
        queryBuilder = queryBuilder.where(
          "DATE(o.Order_Time) <= DATE(:endDate)",
          { endDate }
        );
      }

      // 添加模块筛选条件
      if (moduleId) {
        queryBuilder = queryBuilder.andWhere(
          "EXISTS (SELECT 1 FROM Advice a1 WHERE a1.Customer_ID = o.Customer_ID AND a1.Advice_Module_ID = :moduleId AND a1.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a1.Customer_ID))",
          { moduleId }
        );
      }

      // 添加医生筛选条件 - 需要通过子查询获取最新建议的医生ID
      if (doctorId) {
        queryBuilder = queryBuilder.andWhere(
          "EXISTS (SELECT 1 FROM Advice a WHERE a.Customer_ID = o.Customer_ID AND a.Advice_User_ID = :doctorId AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID))",
          { doctorId }
        );
      }

      // 添加客户姓名筛选条件
      if (customerName) {
        queryBuilder = queryBuilder.andWhere("c.name LIKE :customerName", {
          customerName: `%${customerName}%`,
        });
      }

      // 添加客户电话筛选条件
      if (customerPhone) {
        queryBuilder = queryBuilder.andWhere("cp.Phone LIKE :customerPhone", {
          customerPhone: `%${customerPhone}%`,
        });
      }

      // 添加订单类型筛选条件
      if (orderType) {
        queryBuilder = queryBuilder.andWhere("o.Order_Type = :orderType", {
          orderType,
        });
      }

      // 添加套餐名称筛选条件
      if (groupName) {
        queryBuilder = queryBuilder.andWhere(
          "o.Check_Group_Name LIKE :groupName",
          {
            groupName: `%${groupName}%`,
          }
        );
      }

      // 添加诊断名称筛选条件
      if (diagnosisName) {
        queryBuilder = queryBuilder.andWhere(
          "s.diagnosisName LIKE :diagnosisName",
          {
            diagnosisName: `%${diagnosisName}%`,
          }
        );
      }

      // 添加性别筛选条件
      if (gender) {
        // 移除性别转换，保持原始输入
        const genderValue = gender;
        queryBuilder = queryBuilder.andWhere("c.gender = :gender", {
          gender: genderValue,
        });
        this.logger.log(`性别筛选: ${gender} 被转换为 ${genderValue}`);
      }

      // 添加年龄范围筛选条件
      if (minAge && maxAge) {
        queryBuilder = queryBuilder.andWhere(
          "TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= :minAge AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= :maxAge",
          { minAge: parseInt(minAge), maxAge: parseInt(maxAge) }
        );
        this.logger.log(`年龄筛选条件: 最小${minAge}岁, 最大${maxAge}岁`);
      }

      // 添加医院筛选条件
      if (hospitalName) {
        queryBuilder = queryBuilder.andWhere("hsa.name = :hospitalName", {
          hospitalName,
        });
      }

      // 添加随访状态筛选条件 - 使用 Followup_Task
      if (followupStatus) {
        if (followupStatus === "pending") {
          queryBuilder = queryBuilder.andWhere(
            "EXISTS (SELECT 1 FROM Followup_Task ft WHERE ft.customer_id = o.Customer_ID AND ft.status = :status)",
            { status: "pending" }
          );
        } else if (followupStatus === "today") {
          queryBuilder = queryBuilder.andWhere(
            "EXISTS (SELECT 1 FROM Followup_Task ft WHERE ft.customer_id = o.Customer_ID AND DATE(ft.startDateTime) = CURDATE())"
          );
        }
      }

      // 获取总记录数
      const countStartTime = Date.now();
      const countQueryBuilder = queryBuilder.clone();
      const total = await countQueryBuilder
        .select("COUNT(DISTINCT o.ID)", "total")
        .getRawOne()
        .then((result) => parseInt(result.total));

      this.logger.log(`总数查询耗时: ${Date.now() - countStartTime}ms`);

      const totalPages = Math.ceil(total / limit);
      this.logger.log(`查询总记录数: ${total}, 总页数: ${totalPages}`);

      if (total === 0) {
        return {
          data: [],
          pagination: {
            total: 0,
            totalPages: 0,
            currentPage: page,
            limit: Number(limit),
          },
        };
      }

      // 获取分页的订单ID列表
      const dataStartTime = Date.now();

      const baseQuery = queryBuilder
        .select(["DISTINCT o.ID as order_id", "o.Order_Time"])
        .orderBy("o.Order_Time", "DESC")
        .addOrderBy("o.ID", "DESC")
        .limit(Number(limit))
        .offset((page - 1) * limit);

      const orderIds = await baseQuery.getRawMany();

      if (!orderIds || orderIds.length === 0) {
        return {
          data: [],
          pagination: {
            total,
            totalPages,
            currentPage: page,
            limit: Number(limit),
          },
        };
      }

      const ids = orderIds.map((row) => row.order_id);
      this.logger.log(
        `当前页查询到 ${orderIds.length} 条记录，IDs: ${JSON.stringify(ids.slice(0, 5))}...`
      );

      // 获取具体数据 - 这部分仍使用原生SQL，因为涉及复杂的聚合和JSON函数
      const query = `
          WITH LatestAdvice AS (
            SELECT 
              a.Customer_ID,
              a.Advice_Module_ID,
              a.Advice_User_ID,
              a.Assign_User_ID,
              a.AI_Created,
              a.datetime,
              ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
            FROM Advice a
            JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (${ids.join(",")})
          ),
          DiagnosisSummary AS (
            SELECT 
              o.ID,
              GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
            FROM Orders o
            LEFT JOIN Order_Summary os ON o.ID = os.OrderID
            LEFT JOIN Summary s ON os.SummaryID = s.ID
            WHERE o.ID IN (${ids.join(",")})
            GROUP BY o.ID
          )
          SELECT 
            o.ID,
            o.ID as OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.bizType,
            o.subBizType,
            o.api_id,
            COALESCE(hsa.name, '-') as data_source_name,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.ID AS customer_id,
            COALESCE(ds2.diagnosisNames, '-') as diagnosisNames,
            la.Advice_Module_ID,
            la.Advice_User_ID, 
            la.Assign_User_ID,
            CASE WHEN la.AI_Created = 1 THEN true ELSE false END as ai_created,
            am.name as AdviceModuleName,
            COALESCE(u1.Name, '-') as managerName,
            COALESCE(u2.Name, '-') as doctorName,
            JSON_OBJECT(
              'id', COALESCE(u1.ID, 0),
              'name', COALESCE(u1.Name, '未知'),
              'username', COALESCE(u1.Username, '未知'),
              'phone', COALESCE(u1.Phone, '未知'),
              'role', 'manager',
              'assign_user_id', COALESCE(la.Assign_User_ID, 0)
            ) as manager_debug,
            JSON_OBJECT(
              'id', COALESCE(u2.ID, 0),
              'name', COALESCE(u2.Name, '未知'),
              'username', COALESCE(u2.Username, '未知'),
              'phone', COALESCE(u2.Phone, '未知'),
              'role', 'doctor',
              'advice_user_id', COALESCE(la.Advice_User_ID, 0)
            ) as doctor_debug,
            (
              SELECT JSON_ARRAYAGG(
                JSON_OBJECT(
                  'ID', ft.id,
                  'customerId', ft.customer_id,
                  'taskId', ft.id,
                  'status', ft.status,
                  'priority', ft.priority,
                  'contactMethod', ft.contact_method,
                  'staffId', ft.staff_id,
                  'staffName', staff.Name,
                  'startDateTime', ft.startDateTime,
                  'endDateTime', ft.endDateTime,
                  'notes', ft.notes,
                  'isOverdue', CASE WHEN ft.endDateTime < NOW() AND ft.status = 'pending' THEN true ELSE false END,
                  'displayText', CONCAT(
                    COALESCE(staff.Name, '未分配'), 
                    '任务时间：', 
                    DATE_FORMAT(ft.startDateTime, '%Y-%m-%d %H:%i'),
                    CASE WHEN ft.endDateTime < NOW() AND ft.status = 'pending' THEN '（任务超时）' ELSE '' END
                  )
                )
              )
              FROM Followup_Task ft
              LEFT JOIN User staff ON ft.staff_id = staff.ID
              WHERE ft.customer_id = o.Customer_ID 
                AND ft.status IN ('pending', 'processing')
                AND ft.startDateTime IS NOT NULL
            ) as followup_info
          FROM Orders o
          JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          LEFT JOIN DiagnosisSummary ds2 ON o.ID = ds2.ID
          LEFT JOIN LatestAdvice la ON o.Customer_ID = la.Customer_ID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID AND la.Assign_User_ID IS NOT NULL
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID AND la.Advice_User_ID IS NOT NULL
          WHERE o.ID IN (${ids.join(",")})
          ORDER BY o.Order_Time DESC, o.ID DESC
      `;

      const result = await this.orderRepository.query(query);
      this.logger.log(`数据查询耗时: ${Date.now() - dataStartTime}ms`);
      this.logger.log(`查询到 ${result.length} 条记录`);

      // 记录总查询时间
      this.logger.log(`总查询耗时: ${Date.now() - startTime}ms`);

      return {
        data: result,
        pagination: {
          total,
          totalPages,
          currentPage: page,
          limit: Number(limit),
        },
      };
    } catch (error) {
      console.error("Error in getOrdersByDate:", error);
      this.logger.error(`订单查询失败: ${error.message}`);
      throw error;
    }
  }

  async getDatesWithOrders(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = "dates_with_orders";

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT Order_Time 
        FROM Orders 
        WHERE Order_Time IS NOT NULL 
        ORDER BY Order_Time DESC
        LIMIT 90
      `;

      const result = await this.orderRepository.query(query);
      const dates = result.map((row) => row.Order_Time);

      // 存入缓存
      this.cache.set(cacheKey, { data: dates, timestamp: Date.now() });

      return dates;
    } catch (error) {
      console.error("Error getting dates with orders:", error);
      throw new Error(`Failed to get dates with orders: ${error.message}`);
    }
  }

  async getOrdersByID(orderId: string): Promise<Order[]> {
    try {
      // 首先判断参数是数字ID还是UUID
      const isNumeric = /^\d+$/.test(orderId);

      // 构建更高效的查询
      const query = `
          SELECT 
            o.ID,
            o.ID as OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.api_id,
            o.hospital_id,
            o.system_id,
            o.pkg_name,
            COALESCE(hsa.name, '-') as data_source_name,
            c.name AS customer_name,
            cp.Phone AS customer_phone,
            c.ID AS customer_id,
            c.Customer_Number AS customerNumber,
            c.gender AS customer_gender,
            c.birthday AS customer_birthday,
            c.email,
            c.address,
            c.marital_status,
            c.occupation,
            c.blood_type,
            c.emergency_contact,
            c.emergency_phone,
            -- 获取最新的身高体重信息
            (SELECT height FROM Physical_Exam_Record 
             WHERE Customer_ID = c.ID 
             ORDER BY exam_date DESC LIMIT 1) as height,
            (SELECT weight FROM Physical_Exam_Record 
             WHERE Customer_ID = c.ID 
             ORDER BY exam_date DESC LIMIT 1) as weight,
            -- 通过Order_Review表关联Review表
            (SELECT r.ID 
             FROM Order_Review or_r 
             JOIN Review r ON or_r.ReviewID = r.ID 
             WHERE or_r.OrderID = o.ID 
             LIMIT 1) as ReviewID,
            -- 诊断名称将通过summaries数组返回
            -- 最新的建议模块ID和相关信息
            (SELECT a.Advice_Module_ID 
             FROM Advice a 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as Advice_Module_ID,
            (SELECT am.name 
             FROM Advice a 
             JOIN Advice_Module am ON a.Advice_Module_ID = am.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as AdviceModuleName,
            -- 管理者和医生信息
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Assign_User_ID = u.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as managerName,
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Advice_User_ID = u.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as doctorName,
            -- 获取最新的建议是否由AI创建
            (SELECT a.AI_Created 
             FROM Advice a 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as ai_created
          FROM Orders o
          LEFT JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          WHERE 
      `;

      let finalQuery = "";
      let queryParams = [];

      if (isNumeric) {
        finalQuery = query + "o.ID = ?";
        queryParams = [orderId];
      } else {
        finalQuery = query + "o.Order_Code = ?";
        queryParams = [orderId];
      }

      const result = await this.orderRepository.query(finalQuery, queryParams);

      if (!result || result.length === 0) {
        throw new Error(`未找到ID为 ${orderId} 的订单`);
      }

      // 为每个订单添加summaries数组
      const ordersWithSummaries = await Promise.all(
        result.map(async (order) => {
          const summariesQuery = `
            SELECT 
              s.ID as summaryId,
              s.diagnosisName,
              s.isCritical,
              s.sort
            FROM Order_Summary os 
            JOIN Summary s ON os.SummaryID = s.ID 
            WHERE os.OrderID = ? AND s.diagnosisName IS NOT NULL AND s.diagnosisName != ''
            ORDER BY s.isCritical DESC, s.sort ASC, s.ID ASC
          `;

          const summaries = await this.orderRepository.query(summariesQuery, [
            order.ID,
          ]);

          return {
            ...order,
            summaries: summaries || [],
          };
        })
      );

      return ordersWithSummaries;
    } catch (error) {
      this.logger.error(`订单查询失败: ${error.message}`);
      throw error;
    }
  }

  async getDiagnosisNames(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = "diagnosis_names";

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT diagnosisName 
        FROM Summary 
        WHERE diagnosisName IS NOT NULL 
        ORDER BY diagnosisName
      `;

      const result = await this.orderRepository.query(query);
      const diagnosisNames = result.map((row) => row.diagnosisName);

      // 存入缓存
      this.cache.set(cacheKey, { data: diagnosisNames, timestamp: Date.now() });

      return diagnosisNames;
    } catch (error) {
      console.error("Error getting diagnosis names:", error);
      throw new Error(`Failed to get diagnosis names: ${error.message}`);
    }
  }

  async getOrderTypes(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = "order_types";

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT Order_Type 
        FROM Orders 
        WHERE Order_Type IS NOT NULL 
        ORDER BY Order_Type
      `;

      const result = await this.orderRepository.query(query);
      const orderTypes = result.map((row) => row.Order_Type);

      // 存入缓存
      this.cache.set(cacheKey, { data: orderTypes, timestamp: Date.now() });

      return orderTypes;
    } catch (error) {
      console.error("Error getting order types:", error);
      throw new Error(`Failed to get order types: ${error.message}`);
    }
  }

  async getHospitals(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = "hospitals";

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      // 根据需求，返回指定的医院列表（修正名称）
      const hospitals = [
        "Excel数据导入", // 添加 Excel数据导入 选项
        "黄冈市中心医院（袋鼠）",
        "黄冈市中心医院（体软）",
        "黄冈市中医院（体软）",
        "余干县人民医院（体软）",
      ];

      // 存入缓存
      this.cache.set(cacheKey, { data: hospitals, timestamp: Date.now() });

      this.logger.log(`获取到 ${hospitals.length} 家医院`);
      return hospitals;
    } catch (error) {
      console.error("Error getting hospitals:", error);
      throw new Error(`Failed to get hospitals: ${error.message}`);
    }
  }

  /**
   * 获取 Orders 表中去重的 bizType 列值
   */
  async getDistinctBizTypes(): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT bizType
        FROM Orders
        WHERE bizType IS NOT NULL AND bizType != ''
        ORDER BY bizType
      `;
      const result = await this.orderRepository.query(query);
      return result.map((r) => r.bizType);
    } catch (error) {
      this.logger.error(`获取去重 bizType 失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取 Orders 表中去重的 subBizType 列值
   */
  async getDistinctSubBizTypes(bizType?: string): Promise<string[]> {
    try {
      let query: string;
      let params: any[] = [];
      if (bizType) {
        query = `
          SELECT DISTINCT subBizType
          FROM Orders
          WHERE subBizType IS NOT NULL AND subBizType != '' AND bizType = ?
          ORDER BY subBizType
        `;
        params = [bizType];
      } else {
        query = `
          SELECT DISTINCT subBizType
          FROM Orders
          WHERE subBizType IS NOT NULL AND subBizType != ''
          ORDER BY subBizType
        `;
      }
      const result = await this.orderRepository.query(query, params);
      return result.map((r) => r.subBizType);
    } catch (error) {
      this.logger.error(`获取去重 subBizType 失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取 Orders 表中去重的 Check_Group_Name 列值（团检单位名称）
   */
  async getDistinctCheckGroupNames(): Promise<string[]> {
    try {
      const cacheKey = "check_group_names";
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT Check_Group_Name
        FROM Orders
        WHERE Check_Group_Name IS NOT NULL AND Check_Group_Name != ''
        ORDER BY Check_Group_Name
      `;

      const result = await this.orderRepository.query(query);
      const names = result.map((r) => r.Check_Group_Name);

      this.cache.set(cacheKey, { data: names, timestamp: Date.now() });
      this.logger.log(`获取到 ${names.length} 条团检单位名称`);
      return names;
    } catch (error) {
      this.logger.error(`获取去重团检单位名称失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async cancelAssignment(orderIds: string[]): Promise<void> {
    try {
      // 开始事务
      await this.orderRepository.manager.transaction(
        async (transactionalEntityManager) => {
          // 首先获取UUID对应的数字ID
          const getIdsQuery = `
            SELECT ID FROM Orders
            WHERE ID IN (?)
          `;

          const idsResult = await transactionalEntityManager.query(
            getIdsQuery,
            [orderIds]
          );

          if (!idsResult || idsResult.length === 0) {
            throw new Error(`找不到指定的订单: ${orderIds.join(", ")}`);
          }

          const numericIds = idsResult.map((row) => row.ID);

          this.logger.log(`找到的订单数字ID: ${numericIds.join(", ")}`);

          // 先删除建议编辑历史
          const deleteAdviceEditLogQuery = `
            DELETE ael FROM Advice_Edit_Log ael
            INNER JOIN Advice a ON ael.Advice_ID = a.ID
            INNER JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (?)
          `;

          // 然后删除建议
          const deleteAdviceQuery = `
            DELETE a FROM Advice a
            INNER JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (?)
          `;

          await transactionalEntityManager.query(deleteAdviceEditLogQuery, [
            numericIds,
          ]);
          await transactionalEntityManager.query(deleteAdviceQuery, [
            numericIds,
          ]);
        }
      );

      this.logger.log(`成功取消订单的分配: ${orderIds.join(", ")}`);
    } catch (error) {
      this.logger.error(`取消订单分配失败: ${error.message}`, error.stack);
      throw new Error(`Failed to cancel assignments: ${error.message}`);
    }
  }

  // 执行任意SQL查询的通用方法
  async executeQuery(query: string, params: any[] = []): Promise<any[]> {
    try {
      this.logger.log(`执行SQL查询: ${query.replace(/\s+/g, " ")}`);
      this.logger.log(`查询参数: ${JSON.stringify(params)}`);

      const result = await this.connection.query(query, params);

      this.logger.log(
        `查询结果: ${JSON.stringify(result).substring(0, 200)}${result && result.length > 0 ? "..." : ""}`
      );
      return result;
    } catch (error) {
      this.logger.error(`查询执行失败: ${error.message}`);
      throw error;
    }
  }

  async getOrderByUUID(uuid: string): Promise<any> {
    try {
      const query = `
        SELECT *
        FROM Orders
        WHERE Order_Code = ?
      `;

      const result = await this.orderRepository.query(query, [uuid]);

      if (!result || result.length === 0) {
        throw new Error(`未找到UUID为 ${uuid} 的订单`);
      }

      return result[0];
    } catch (error) {
      this.logger.error(`通过UUID获取订单失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  // 通过客户ID获取订单信息
  async findByCustomerId(customerId: string): Promise<any[]> {
    try {
      // 先获取订单基本信息
      const orderQuery = `
        SELECT 
          o.ID,
          o.Customer_ID,
          o.Order_Code,
          o.Order_Time,
          o.Order_Type,
          o.Check_Group_Name,
          o.bizType,
          o.subBizType,
          o.pkg_name,
          o.hospital_id,
          o.system_id,
          o.api_id,
          c.name AS customer_name,
          c.gender AS customer_gender,
          c.birthday AS customer_birthday,
          c.Customer_Number AS customer_number,
          (SELECT Phone FROM Customer_Phone WHERE Customer_ID = c.ID LIMIT 1) AS customer_phone,
          COALESCE(hsa.name, '-') AS data_source_name
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
        WHERE o.Customer_ID = ?
        ORDER BY o.Order_Time DESC
      `;

      const orders = await this.orderRepository.query(orderQuery, [
        parseInt(customerId),
      ]);

      if (!orders || orders.length === 0) {
        return [];
      }

      // 获取所有订单ID
      const orderIds = orders.map((order) => order.ID);

      // 获取订单对应的summaries信息
      const summariesQuery = `
        SELECT 
          os.OrderID,
          s.ID as summaryId,
          s.diagnosisName
        FROM Order_Summary os 
        JOIN Summary s ON os.SummaryID = s.ID 
        WHERE os.OrderID IN (${orderIds.map(() => "?").join(",")})
        ORDER BY os.OrderID, s.ID
      `;

      const summariesData = await this.orderRepository.query(
        summariesQuery,
        orderIds
      );

      // 将summaries数据按订单ID分组
      const summariesByOrderId = summariesData.reduce((acc, summary) => {
        if (!acc[summary.OrderID]) {
          acc[summary.OrderID] = [];
        }
        acc[summary.OrderID].push({
          summaryId: summary.summaryId,
          diagnosisName: summary.diagnosisName,
        });
        return acc;
      }, {});

      // 为每个订单添加summaries数组
      const result = orders.map((order) => ({
        ...order,
        summaries: summariesByOrderId[order.ID] || [],
      }));

      return result;
    } catch (error) {
      this.logger.error(
        `通过客户ID获取订单失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 智能处理时间范围参数
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @param days 天数（最近几天）
   * @param diffdays 往前推几天（默认0表示包含今天，1表示到昨天）
   * @returns 包含startDate和endDate的完整时间戳对象
   */
  private processTimeRange(
    startDate?: string,
    endDate?: string,
    days?: number,
    diffdays: number = 0
  ): { startDate: string; endDate: string } {
    // 优先级1: 如果明确传入了起始和结束日期，直接使用
    if (startDate && endDate) {
      let processedStartDate = startDate;
      let processedEndDate = endDate;

      // 检查是否只有日期部分（没有时间精度），添加时间部分
      if (/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        processedStartDate = startDate + " 00:00:00";
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        processedEndDate = endDate + " 23:59:59";
      }

      this.logger.log(
        `[时间范围] 使用传入的日期范围: ${processedStartDate} 到 ${processedEndDate}`
      );
      return {
        startDate: processedStartDate,
        endDate: processedEndDate,
      };
    }

    // 优先级2: 如果传入了天数参数，计算最近N天的时间范围
    if (days && days > 0) {
      const numDays = Math.floor(days);
      const numDiffdays = Math.floor(diffdays);

      // 根据diffdays参数计算结束日期
      // diffdays=0: 今天 23:59:59, diffdays=1: 昨天 23:59:59, diffdays=3: 3天前 23:59:59
      const endDate = new Date();
      endDate.setDate(endDate.getDate() - numDiffdays);
      const calculatedEndDate = this.formatDateTime(endDate, "23:59:59");

      // 从结束日期往前推(N-1)天作为开始日期，确保总共是N天数据
      // 例如：15天数据应该是从结束日期往前推14天，这样包含结束日期当天总共15天
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - (numDays - 1));
      const calculatedStartDate = this.formatDateTime(startDate, "00:00:00");

      this.logger.log(
        `[时间范围] 使用天数参数 ${numDays} 天，往前推 ${numDiffdays} 天，计算范围: ${calculatedStartDate} 到 ${calculatedEndDate}`
      );
      return {
        startDate: calculatedStartDate,
        endDate: calculatedEndDate,
      };
    }

    // 优先级3: 默认情况，使用昨天的时间范围
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const defaultStartDate = this.formatDateTime(yesterday, "00:00:00");
    const defaultEndDate = this.formatDateTime(yesterday, "23:59:59");

    this.logger.log(
      `[时间范围] 使用默认时间范围（昨天）: ${defaultStartDate} 到 ${defaultEndDate}`
    );
    return {
      startDate: defaultStartDate,
      endDate: defaultEndDate,
    };
  }

  /**
   * 格式化日期时间
   * @param date 日期对象
   * @param time 时间部分，如 '00:00:00' 或 '23:59:59'
   * @returns 格式化后的日期时间字符串
   */
  private formatDateTime(date: Date, time: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day} ${time}`;
  }

  /**
   * 根据时间范围获取订单列表
   * @param startDate 开始日期
   * @param endDate 结束日期
   * @param apiId 医院API ID（可选，不传则获取所有医院的订单）
   * @returns 订单列表
   */
  async getOrdersByTimeRange(
    startDate: string,
    endDate: string,
    apiId?: number
  ): Promise<Order[]> {
    try {
      let logMessage = `获取时间范围 ${startDate} 到 ${endDate} 的订单`;
      if (apiId) {
        logMessage += `，医院API ID: ${apiId}`;
      } else {
        logMessage += `，所有医院`;
      }
      this.logger.log(logMessage);

      const query = this.orderRepository
        .createQueryBuilder("order")
        .where("order.Order_Time >= :startDate", { startDate })
        .andWhere("order.Order_Time <= :endDate", { endDate });

      // 如果指定了医院API ID，添加过滤条件
      if (apiId) {
        query.andWhere("order.api_id = :apiId", { apiId });
      }

      query.orderBy("order.Order_Time", "ASC");

      const orders = await query.getMany();
      this.logger.log(`找到 ${orders.length} 个订单`);

      return orders;
    } catch (error) {
      this.logger.error(`获取订单列表失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 添加订单健康档案处理任务到队列
   * @param orderId 订单ID
   * @returns 队列任务ID和状态
   */
  async processOrderHealthRecord(orderId: number): Promise<{
    success: boolean;
    orderId: string;
    jobId?: string;
    message?: string;
    error?: string;
  }> {
    try {
      this.logger.log(`添加订单 ${orderId} 的健康档案处理任务到队列`);

      // 检查是否有相同订单的活跃任务正在处理
      const activeJobs = await this.healthRecordQueue.getActive();
      const hasActiveJob = activeJobs.some(
        (job) => job.data.orderId === orderId
      );

      if (hasActiveJob) {
        this.logger.warn(`订单 ${orderId} 已有活跃任务正在处理，跳过重复添加`);
        return {
          success: false,
          orderId: orderId.toString(),
          message: "该订单已有任务正在处理中",
        };
      }

      const job = await this.healthRecordQueue.add(
        JOB_TYPES.PROCESS_ORDER_HEALTH_RECORD,
        {
          orderId: orderId,
        },
        {
          attempts: QUEUE_CONFIG.PROCESS_ORDER_HEALTH_RECORD_ATTEMPTS,
          backoff: {
            type: "exponential",
            delay: QUEUE_CONFIG.RETRY_DELAY,
          },
          delay: QUEUE_CONFIG.DEFAULT_DELAY,
          removeOnComplete: 10, // 减少保留完成任务数量，加快清理
          removeOnFail: 30, // 减少保留失败任务数量
          // 使用时间戳确保任务唯一性，允许重复执行
          jobId: `health-record-${orderId}-${Date.now()}`,
        }
      );

      this.logger.log(
        `订单 ${orderId} 的处理任务已添加到队列，任务ID: ${job.id}`
      );

      return {
        success: true,
        orderId: orderId.toString(),
        jobId: job.id?.toString(),
        message: "任务已添加到队列",
      };
    } catch (error) {
      this.logger.error(
        `添加订单 ${orderId} 的任务到队列失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        orderId: orderId.toString(),
        error: error.message,
      };
    }
  }

  /**
   * 处理单个订单的健康档案数据并生成AI分析（内部方法，由队列处理器调用）
   * @param orderId 订单ID
   * @returns AI分析结果和保存状态
   */
  async processOrderHealthRecordInternal(orderId: number): Promise<{
    success: boolean;
    orderId: string;
    message?: string;
    error?: string;
  }> {
    try {
      this.logger.log(`开始处理订单 ${orderId} 的健康档案`);

      // 1. 通过订单ID获取健康档案数据
      const healthRecordOptions = {
        includeBasicInfo: true,
        includeMedicalHistory: true,
        includeMedication: true,
        includeLifestyle: true,
        includePhysicalExam: true,
        includeExam: true,
        includeSurvey: true,
        includeSummaries: true,
        includeSummariesAiDify: false,
      };

      const healthRecordData =
        await this.healthRecordService.getHealthRecordByOrder(
          orderId,
          healthRecordOptions
        );

      if (!healthRecordData) {
        this.logger.warn(`订单 ${orderId} 没有健康档案数据，跳过处理`);
        return {
          success: false,
          orderId: orderId.toString(),
          message: "没有健康档案数据",
        };
      }

      // 2. 调用AI分析处理健康档案
      const aiResult = await this.processHealthRecord(
        healthRecordData,
        orderId.toString()
      );

      // 3. 解析AI结果并保存到数据库
      await this.saveAiAnalysisResultsInternal(aiResult, orderId);
      // 4. 自动生成随访话术
      try {
        this.logger.log(`为订单 ${orderId} 自动生成随访话术`);
        const scriptResult =
          await this.aiScriptService.generateFollowupScriptForOrder(orderId);

        if (scriptResult.success) {
          this.logger.log(`订单 ${orderId} 的随访话术生成成功`);
        } else {
          this.logger.warn(
            `订单 ${orderId} 的随访话术生成失败: ${scriptResult.error}`
          );
        }
      } catch (scriptError) {
        // 随访话术生成失败不影响整个流程，只记录警告
        this.logger.warn(
          `订单 ${orderId} 的随访话术生成出现异常: ${scriptError.message}`
        );
      }

      this.logger.log(`订单 ${orderId} 处理完成`);
      return {
        success: true,
        orderId: orderId.toString(),
        message: "处理成功",
      };
    } catch (error) {
      this.logger.error(
        `处理订单 ${orderId} 失败: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        orderId: orderId.toString(),
        error: error.message,
      };
    }
  }

  /**
   * 保存AI分析结果到Summary_AiDify表（公共方法，供WorkflowService调用）
   * @param aiResult AI分析结果
   * @param orderId 订单ID
   */
  async saveAiAnalysisResults(
    aiResult: any,
    orderId: number
  ): Promise<void> {
    return this.saveAiAnalysisResultsInternal(aiResult, orderId);
  }

  /**
   * 保存AI分析结果到Summary_AiDify表（内部实现）
   * @param aiResult AI分析结果
   * @param orderId 订单ID
   */
  private async saveAiAnalysisResultsInternal(
    aiResult: any,
    orderId: number
  ): Promise<void> {
    try {
      this.logger.log(`保存订单 ${orderId} 的AI分析结果`);

      let analysisData = aiResult;

      const order = await this.orderRepository.findOne({
        where: { ID: orderId },
      });

      // 如果是字符串，尝试解析
      if (typeof analysisData === "string") {
        try {
          analysisData = JSON.parse(analysisData);
        } catch (parseError) {
          this.logger.error(`解析AI结果失败: ${parseError.message}`);
          throw new Error("AI结果格式无效");
        }
      }

      // 检查数据格式
      if (!analysisData.summaries || !Array.isArray(analysisData.summaries)) {
        this.logger.error("AI结果缺少summaries字段或格式不正确");
        return;
      }

      // 先根据SummaryID数组删除旧记录
      const summaryIds: number[] = analysisData.summaries
        .map((s: any) => parseInt(s.summaryId))
        .filter((id: number) => Number.isFinite(id));

      if (summaryIds.length > 0) {
        this.logger.log(
          `检测到 ${summaryIds.length} 个SummaryID，开始删除旧记录`
        );
        await this.summaryAiDifyRepository
          .createQueryBuilder()
          .delete()
          .from(SummaryAiDify)
          .where("SummaryID IN (:...summaryIds)", { summaryIds })
          .execute();
        this.logger.log(`已删除旧记录，SummaryID集合: ${summaryIds.join(",")}`);
      }

      // 批量保存到数据库
      const summaryEntities: SummaryAiDify[] = [];
      const recheckEntitiesToInsert: SummaryRecheck[] = [];
      const recheckEntitiesToUpdate: {
        entity: SummaryRecheck;
        updateData: Partial<SummaryRecheck>;
      }[] = [];

      for (const summary of analysisData.summaries) {
        const entity = new SummaryAiDify();
        entity.summaryId = parseInt(summary.summaryId);
        entity.diagnosisName = summary.diagnosisName;
        entity.content = summary.content;
        entity.createtime = new Date();

        // 处理生活建议
        if (summary.lifeAdvice) {
          entity.food = summary.lifeAdvice.food;
          entity.exercise = summary.lifeAdvice.exercise;
        }

        summaryEntities.push(entity);

        // 处理复查记录
        if (summary.rechecks && Array.isArray(summary.rechecks)) {
          for (const recheck of summary.rechecks) {
            //const isAiGenerated = recheck.id.toLowerCase().includes("ai");
            const isNaN = !/^\d+$/.test((recheck.id ?? "").trim());

            if (isNaN) {
              //检查months及union_name字段
              if (recheck.months && recheck.union_name) {
                // AI生成的数据进行插入
                const recheckEntity = new SummaryRecheck();
                recheckEntity.summaryId = parseInt(summary.summaryId);
                recheckEntity.months = Number.isNaN(recheck.months)
                  ? 0
                  : recheck.months;
                recheckEntity.unionNames = recheck.union_name;
                recheckEntity.recommendedDepartments =
                  recheck.recommended_departments || "";
                recheckEntity.dataSource = "AiGenerated";
                recheckEntity.createdAt = new Date();
                recheckEntity.updatedAt = new Date();

                recheckEntity.hospitalId = order.hospitalId;
                recheckEntity.systemId = order.systemId;
                recheckEntity.apiId = order.apiId;

                recheckEntitiesToInsert.push(recheckEntity);
              }
            } else {
              // 非AI生成的数据进行更新
              const existingRecheck =
                await this.summaryRecheckRepository.findOne({
                  where: {
                    ID: parseInt(recheck.id),
                  },
                });

              if (existingRecheck) {
                const updateData: Partial<SummaryRecheck> = {
                  recommendedDepartments:
                    recheck.recommended_departments ||
                    existingRecheck.recommendedDepartments,
                  dataSource: "DataSync",
                  updatedAt: new Date(),
                };

                recheckEntitiesToUpdate.push({
                  entity: existingRecheck,
                  updateData,
                });
              }
            }
          }
        }
      }

      // 保存AI分析结果
      if (summaryEntities.length > 0) {
        await this.summaryAiDifyRepository.save(summaryEntities);
        this.logger.log(
          `订单 ${orderId} 保存了 ${summaryEntities.length} 条AI分析记录`
        );
      }

      // 保存AI生成的复查记录
      if (recheckEntitiesToInsert.length > 0) {
        await this.summaryRecheckRepository.save(recheckEntitiesToInsert);
        this.logger.log(
          `订单 ${orderId} 新增了 ${recheckEntitiesToInsert.length} 条AI生成的复查记录`
        );
      }

      // 更新非AI生成的复查记录
      if (recheckEntitiesToUpdate.length > 0) {
        for (const { entity, updateData } of recheckEntitiesToUpdate) {
          await this.summaryRecheckRepository.update(entity.ID, updateData);
        }
        this.logger.log(
          `订单 ${orderId} 更新了 ${recheckEntitiesToUpdate.length} 条复查记录的推荐科室和更新时间`
        );
      }
    } catch (error) {
      this.logger.error(`保存AI分析结果失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 通过订单号查询订单ID
   * @param orderCode 订单号
   * @returns 订单ID，如果未找到则返回 null
   */
  async getOrderIdByCode(orderCode: string): Promise<number | null> {
    try {
      this.logger.log(`查询订单号: ${orderCode}`);
      
      const order = await this.orderRepository.findOne({
        where: { orderCode: orderCode },
        select: ['ID'],
      });

      if (!order) {
        this.logger.warn(`未找到订单号为 ${orderCode} 的订单`);
        return null;
      }

      this.logger.log(`找到订单ID: ${order.ID}`);
      return order.ID;
    } catch (error) {
      this.logger.error(`查询订单ID失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 根据订单ID获取随访任务字典信息
   * @param orderId 订单ID
   * @returns 包含字典ID和名称的对象
   */
  async getFollowupTaskDictByOrderId(orderId: number): Promise<{
    orderId: number;
    dictId: number;
    dictName: string;
  }> {
    try {
      this.logger.log(`开始查询订单ID ${orderId} 的随访任务字典信息`);

      // 1. 从 Followup_Task 表中根据 order_id 查找 dict_id
      const followupTaskQuery = `
        SELECT dict_id 
        FROM Followup_Task 
        WHERE order_id = ? 
        LIMIT 1
      `;

      const followupTaskResult = await this.orderRepository.query(
        followupTaskQuery,
        [orderId]
      );

      if (!followupTaskResult || followupTaskResult.length === 0) {
        throw new Error(`未找到订单ID ${orderId} 对应的随访任务记录`);
      }

      const dictId = followupTaskResult[0].dict_id;
      this.logger.log(`订单ID ${orderId} 对应的字典ID: ${dictId}`);

      // 2. 从 Followup_Task_Dict 表中根据 dict_id 查找 name
      const dictQuery = `
        SELECT id, name 
        FROM Followup_Task_Dict 
        WHERE id = ?
      `;

      const dictResult = await this.orderRepository.query(dictQuery, [dictId]);

      if (!dictResult || dictResult.length === 0) {
        throw new Error(`未找到字典ID ${dictId} 对应的字典记录`);
      }

      const dictName = dictResult[0].name;
      this.logger.log(`字典ID ${dictId} 对应的名称: ${dictName}`);

      // 3. 返回组合对象
      const result = {
        orderId: orderId,
        dictId: dictId,
        dictName: dictName,
      };

      this.logger.log(`查询完成，返回结果: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(
        `查询订单ID ${orderId} 的随访任务字典信息失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 批量处理指定订单ID列表的健康档案数据并生成AI分析
   * @param orderIdsQuery 订单ID列表查询参数
   * @returns 批量处理结果
   */
  async batchProcessOrdersHealthRecordByIds(orderIdsQuery: {
    orderIds: number[];
    concurrency?: number;
  }): Promise<{
    total: number;
    success: number;
    failed: number;
    results: Array<{
      success: boolean;
      orderId: string;
      message?: string;
      error?: string;
    }>;
  }> {
    try {
      this.logger.log(
        `开始批量处理指定的 ${orderIdsQuery.orderIds.length} 个订单健康档案`
      );

      // 1. 根据订单ID获取订单列表
      const orders = await this.orderRepository.find({
        where: {
          ID: In(orderIdsQuery.orderIds),
        },
      });

      if (orders.length === 0) {
        this.logger.warn("指定的订单ID列表中没有找到有效订单");
        return {
          total: 0,
          success: 0,
          failed: 0,
          results: [],
        };
      }

      // 2. 检查哪些订单ID没有找到
      const foundOrderIds = orders.map((order) => order.ID);
      const notFoundOrderIds = orderIdsQuery.orderIds.filter(
        (id) => !foundOrderIds.includes(id)
      );

      if (notFoundOrderIds.length > 0) {
        this.logger.warn(`以下订单ID未找到: ${notFoundOrderIds.join(", ")}`);
      }

      // 3. 批量处理找到的订单
      this.logger.log(`开始处理 ${orders.length} 个订单`);

      const results: Array<{
        success: boolean;
        orderId: string;
        jobId?: string;
        message?: string;
        error?: string;
      }> = [];

      // 添加未找到的订单到结果中
      for (const notFoundId of notFoundOrderIds) {
        results.push({
          success: false,
          orderId: notFoundId.toString(),
          error: "订单不存在",
        });
      }

      // 批量处理找到的订单
      for (const order of orders) {
        const result = await this.processOrderHealthRecord(order.ID);
        results.push(result);
      }

      this.logger.log(`已处理 ${orders.length} 个订单`);

      // 4. 统计结果
      const successCount = results.filter((r) => r.success).length;
      const failedCount = results.filter((r) => !r.success).length;

      this.logger.log(
        `批量处理完成: 总计 ${orderIdsQuery.orderIds.length}, 成功 ${successCount}, 失败 ${failedCount}`
      );

      return {
        total: orderIdsQuery.orderIds.length,
        success: successCount,
        failed: failedCount,
        results: results,
      };
    } catch (error) {
      this.logger.error(
        `批量处理指定订单健康档案失败: ${error.message}`,
        error.stack
      );
      throw new Error(`批量处理失败: ${error.message}`);
    }
  }

  /**
   * 批量处理时间范围内的订单健康档案
   * @param timeRangeQuery 时间范围查询参数
   * @returns 处理结果统计
   */
  async batchProcessOrdersHealthRecord(
    timeRangeQuery: TimeRangeQueryDto
  ): Promise<{
    total: number;
    success: number;
    failed: number;
    results: Array<{
      success: boolean;
      orderId: string;
      message?: string;
      error?: string;
    }>;
  }> {
    try {
      this.logger.log("开始批量处理订单健康档案");

      // 1. 处理时间范围参数
      const { startDate, endDate } = this.processTimeRange(
        timeRangeQuery.startDate,
        timeRangeQuery.endDate,
        timeRangeQuery.days,
        timeRangeQuery.diffdays || 0
      );

      this.logger.log(`处理时间范围: ${startDate} 到 ${endDate}`);

      // 2. 获取该时间段内的所有订单
      const orders = await this.getOrdersByTimeRange(
        startDate,
        endDate,
        timeRangeQuery.apiId
      );

      if (orders.length === 0) {
        this.logger.warn("指定时间范围内没有找到订单");
        return {
          total: 0,
          success: 0,
          failed: 0,
          results: [],
        };
      }

      // 3. 将所有订单批量添加到队列进行处理
      this.logger.log(`开始将 ${orders.length} 个订单添加到队列进行处理`);

      const results: Array<{
        success: boolean;
        orderId: string;
        jobId?: string;
        message?: string;
        error?: string;
      }> = [];

      // 批量添加任务到队列
      for (const order of orders) {
        const result = await this.processOrderHealthRecord(order.ID);
        results.push(result);
      }

      this.logger.log(`已将 ${orders.length} 个订单任务添加到队列`);

      // 4. 统计结果（队列模式下，成功表示任务已添加到队列）
      const successCount = results.filter((r) => r.success).length;
      const failedCount = results.filter((r) => !r.success).length;

      this.logger.log(
        `批量处理完成: 总计 ${orders.length}, 成功 ${successCount}, 失败 ${failedCount}`
      );

      return {
        total: orders.length,
        success: successCount,
        failed: failedCount,
        results: results,
      };
    } catch (error) {
      this.logger.error(
        `批量处理订单健康档案失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 处理健康记录数据并生成AI分析
   * @param healthRecordData 健康记录数据
   * @param orderId 订单ID
   * @returns AI分析结果
   */
  private async processHealthRecord(
    healthRecordData: any,
    orderId: string,
    options?: {
      extraInputs?: Record<string, any>;
    }
  ): Promise<any> {
    try {
      this.logger.log(`开始处理订单 ${orderId} 的健康记录数据`);

      // 1. 上传健康记录数据
      const effectiveApiKey = this.configService.get<string>("DIFY_API_KEY_Summary_AiDify");
      
      if (!effectiveApiKey) {
        throw new Error(
          '健康分析API Key未配置，请在环境变量中设置 DIFY_API_KEY_Summary_AiDify'
        );
      }
      const fileId = await this.difyApiService.uploadFile(
        healthRecordData,
        `health-record-${orderId}.json`,
        effectiveApiKey
      );

      // 2. 执行工作流
      const inputs = {
        // 由调用方可完全覆盖/传入，但此处提供常用文件输入封装
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: fileId,
          type: "custom",
        },
        order_id: orderId,
        ...(options?.extraInputs || {}),
      };
      //工作流输出参数
      const workflowResult = await this.difyApiService.runWorkflow(
        inputs,
        effectiveApiKey
      );

      // 3. 解析结果
      let analysisResult = workflowResult?.text;

      // 4. 如果结果是字符串，尝试解析为JSON
      if (typeof analysisResult === "string") {
        try {
          analysisResult = JSON.parse(analysisResult);
        } catch (parseError) {
          this.logger.warn("无法解析工作流结果为JSON，保持原始格式");
        }
      }

      this.logger.log(`订单 ${orderId} 的健康记录处理完成`);
      return analysisResult;
    } catch (error) {
      this.logger.error(
        `处理订单 ${orderId} 的健康记录失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
}
