import { Injectable, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Connection } from "typeorm";
import { Customer, CustomerPhone } from "./entities/customer.entity";

import * as ExcelJS from "exceljs";

@Injectable()
export class CustomerService {
  private readonly logger = new Logger(CustomerService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly connection: Connection,
  ) { }

  async create(customer: Partial<Customer>): Promise<Customer> {
    const newCustomer = this.customerRepository.create(customer);
    return this.customerRepository.save(newCustomer);
  }

  async findAll(): Promise<Customer[]> {
    return this.customerRepository.find();
  }

  async findOne(id: number): Promise<Customer> {
    // 首先确保企业微信字段存在
    await this.ensureEnterpriseWechatField();

    return this.customerRepository.findOne({ where: { ID: id } });
  }

  async findByCustomerNumber(
    customerNumber: string
  ): Promise<Partial<Customer>> {
    const result = await this.customerRepository.query(
      `SELECT ID, Customer_Number AS customerId FROM Customer WHERE Customer_Number = ?`,
      [customerNumber]
    );

    return result && result.length > 0 ? result[0] : null;
  }

  /**
   * 根据客户编号获取客户档案基本信息
   */
  async getCustomerProfile(customerNumber: string): Promise<any> {
    try {
      const query = `
        SELECT 
          c.Customer_Number as customerNumber,
          c.name,
          c.gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) as age,
          DATE_FORMAT(c.birthday, '%Y-%m-%d') as birthday,
          cp.Phone as phone,
          c.email,
          c.address,
          c.occupation,
          CASE 
            WHEN c.marital_status = 1 THEN '未婚'
            WHEN c.marital_status = 2 THEN '已婚'
            WHEN c.marital_status = 3 THEN '离异'
            WHEN c.marital_status = 4 THEN '丧偶'
            ELSE '未知'
          END as maritalStatus,
          CASE 
            WHEN c.insurance_type = 1 THEN '城镇职工基本医疗保险'
            WHEN c.insurance_type = 2 THEN '城镇居民基本医疗保险'
            WHEN c.insurance_type = 3 THEN '新型农村合作医疗'
            WHEN c.insurance_type = 4 THEN '商业医疗保险'
            WHEN c.insurance_type = 5 THEN '其他'
            ELSE '未知'
          END as insuranceType,
          c.blood_type as bloodType,
          c.emergency_contact as emergencyContact,
          c.emergency_phone as emergencyPhone,
          -- 从最新的体检记录中获取身高体重
          (
            SELECT per.height 
            FROM Physical_Exam_Record per
            WHERE per.Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = ?)
            AND per.height IS NOT NULL 
            ORDER BY per.exam_date DESC 
            LIMIT 1
          ) as height,
          (
            SELECT per.weight 
            FROM Physical_Exam_Record per
            WHERE per.Customer_ID = (SELECT ID FROM Customer WHERE Customer_Number = ?)
            AND per.weight IS NOT NULL 
            ORDER BY per.exam_date DESC 
            LIMIT 1
          ) as weight
        FROM Customer c
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE c.Customer_Number = ?
      `;

      const result = await this.customerRepository.query(query, [
        customerNumber,
        customerNumber,
        customerNumber,
      ]);

      if (!result || result.length === 0) {
        return null;
      }

      const profile = result[0];

      // 处理空值，转换为更友好的显示
      profile.phone = profile.phone || "-";
      profile.email = profile.email || "-";
      profile.address = profile.address || "-";
      profile.occupation = profile.occupation || "-";
      profile.bloodType = profile.bloodType || "-";
      profile.emergencyContact = profile.emergencyContact || "-";
      profile.emergencyPhone = profile.emergencyPhone || "-";
      profile.height = profile.height || null;
      profile.weight = profile.weight || null;

      return profile;
    } catch (error) {
      this.logger.error(`获取客户档案失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 根据客户ID获取客户档案基本信息
   */
  async getCustomerProfileById(customerId: number): Promise<any> {
    try {
      const query = `
        SELECT 
          c.Customer_Number as customerNumber,
          c.name,
          c.gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) as age,
          DATE_FORMAT(c.birthday, '%Y-%m-%d') as birthday,
          cp.Phone as phone,
          c.email,
          c.address,
          c.occupation,
          CASE 
            WHEN c.marital_status = 1 THEN '未婚'
            WHEN c.marital_status = 2 THEN '已婚'
            WHEN c.marital_status = 3 THEN '离异'
            WHEN c.marital_status = 4 THEN '丧偶'
            ELSE '未知'
          END as maritalStatus,
          CASE 
            WHEN c.insurance_type = 1 THEN '城镇职工基本医疗保险'
            WHEN c.insurance_type = 2 THEN '城镇居民基本医疗保险'
            WHEN c.insurance_type = 3 THEN '新型农村合作医疗'
            WHEN c.insurance_type = 4 THEN '商业医疗保险'
            WHEN c.insurance_type = 5 THEN '其他'
            ELSE '未知'
          END as insuranceType,
          c.blood_type as bloodType,
          c.emergency_contact as emergencyContact,
          c.emergency_phone as emergencyPhone,
          -- 从最新的体检记录中获取身高体重
          (
            SELECT per.height 
            FROM Physical_Exam_Record per
            WHERE per.Customer_ID = ?
            AND per.height IS NOT NULL 
            ORDER BY per.exam_date DESC 
            LIMIT 1
          ) as height,
          (
            SELECT per.weight 
            FROM Physical_Exam_Record per
            WHERE per.Customer_ID = ?
            AND per.weight IS NOT NULL 
            ORDER BY per.exam_date DESC 
            LIMIT 1
          ) as weight,
          -- 从最新的订单中获取团检机构信息
          (
            SELECT o.Check_Group_Name 
            FROM Orders o
            WHERE o.Customer_ID = ?
            AND o.Check_Group_Name IS NOT NULL 
            ORDER BY o.Order_Time DESC 
            LIMIT 1
          ) as checkGroupName
        FROM Customer c
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE c.ID = ?
      `;

      const result = await this.customerRepository.query(query, [
        customerId,
        customerId,
        customerId,
        customerId,
      ]);

      if (!result || result.length === 0) {
        return null;
      }

      const profile = result[0];

      // 处理空值，转换为更友好的显示
      profile.phone = profile.phone || "-";
      profile.email = profile.email || "-";
      profile.address = profile.address || "-";
      profile.occupation = profile.occupation || "-";
      profile.bloodType = profile.bloodType || "-";
      profile.emergencyContact = profile.emergencyContact || "-";
      profile.emergencyPhone = profile.emergencyPhone || "-";
      profile.height = profile.height || null;
      profile.weight = profile.weight || null;
      profile.checkGroupName = profile.checkGroupName || "-";

      return profile;
    } catch (error) {
      this.logger.error(`根据ID获取客户档案失败: ${error.message}`);
      throw error;
    }
  }

  async update(id: number, customer: Partial<Customer>): Promise<Customer> {
    await this.customerRepository.update(id, customer);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }

  async getCheckinGoalAndAdviceIdByPhone(phone: string): Promise<any> {
    try {
      const rows = await this.customerRepository.query(
        `SELECT
          c.ID,
          c.Customer_Number,
          cp.Phone AS Customer_Phone,
          am.Name AS Advice_Module_Name,
          at.Name AS Advice_Type_Name,
          a.Advice_Text,
          a.Advice_User_ID,
          a.datetime,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID
         FROM Customer c
         INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         LEFT JOIN Advice a ON c.ID = a.Customer_ID
         LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
         LEFT JOIN Checkin_Type ct ON at.ID = ct.ID
         WHERE cp.Phone = ?`,
        [phone]
      );

      if (!rows || rows.length === 0) {
        return {
          Customer_ID: null,
          Customer_Phone: phone,
          Records: [],
          Advices: [],
          Goals: [],
        };
      }

      const advicesMap = new Map();

      rows.forEach((row) => {
        const {
          Advice_Module_Name,
          Advice_Type_Name,
          Advice_Text,
          Advice_User_ID,
          datetime,
          Checkin_Type_Name,
          Checkin_Type_ID,
        } = row;

        if (Advice_Text && !advicesMap.has(Advice_Text)) {
          advicesMap.set(Advice_Text, {
            Advice_Module_Name,
            Advice_Type_Name,
            Advice_Text,
            Advice_User_ID,
            datetime,
          });
        }
      });

      const advices = Array.from(advicesMap.values());

      const goalRows = await this.customerRepository.query(
        `SELECT
          cg.Quantity,
          cu.Name AS Unit_Name,
          ci.Name AS Interval_Name,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID,
          cu.ID AS Unit_ID,
          ci.ID AS Interval_ID
         FROM Checkin_Goal cg
         JOIN Customer c ON cg.Customer_ID = c.ID
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
         JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
         WHERE cp.Phone = ?`,
        [phone]
      );

      const goals = goalRows.map((row) => ({
        Checkin_Type_Name: row.Checkin_Type_Name,
        Quantity: row.Quantity,
        Unit_Name: row.Unit_Name,
        Interval_Name: row.Interval_Name,
        Checkin_Type_ID: row.Checkin_Type_ID,
        Unit_ID: row.Unit_ID,
        Interval_ID: row.Interval_ID,
      }));

      return {
        Customer_ID: rows[0].Customer_Number,
        Customer_Phone: rows[0].Customer_Phone,
        Records: [],
        Advices: advices,
        Goals: goals,
      };
    } catch (err) {
      console.error(
        "Error fetching checkin goal and advice ID:",
        err.message,
        err.stack
      );
      throw err;
    }
  }

  async getCheckinGoalAndAdviceIdByCustomer(customerId: number): Promise<any> {
    try {
      const rows = await this.customerRepository.query(
        `SELECT
          c.ID,
          c.Customer_Number,
          cp.Phone AS Customer_Phone,
          am.Name AS Advice_Module_Name,
          at.Name AS Advice_Type_Name,
          a.Advice_Text,
          a.Advice_User_ID,
          a.datetime,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID
         FROM Customer c
         LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         LEFT JOIN Advice a ON c.ID = a.Customer_ID
         LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
         LEFT JOIN Checkin_Type ct ON at.ID = ct.ID
         WHERE c.ID = ?`,
        [customerId]
      );

      if (!rows || rows.length === 0) {
        return {
          Customer_ID: null,
          Customer_Phone: null,
          Records: [],
          Advices: [],
          Goals: [],
        };
      }

      const advicesMap = new Map();

      rows.forEach((row) => {
        const {
          Advice_Module_Name,
          Advice_Type_Name,
          Advice_Text,
          Advice_User_ID,
          datetime,
          Checkin_Type_Name,
          Checkin_Type_ID,
        } = row;

        if (Advice_Text && !advicesMap.has(Advice_Text)) {
          advicesMap.set(Advice_Text, {
            Advice_Module_Name,
            Advice_Type_Name,
            Advice_Text,
            Advice_User_ID,
            datetime,
          });
        }
      });

      const advices = Array.from(advicesMap.values());

      const goalRows = await this.customerRepository.query(
        `SELECT
          cg.Quantity,
          cu.Name AS Unit_Name,
          ci.Name AS Interval_Name,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID,
          cu.ID AS Unit_ID,
          ci.ID AS Interval_ID
         FROM Checkin_Goal cg
         JOIN Customer c ON cg.Customer_ID = c.ID
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
         JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
         WHERE c.ID = ?`,
        [customerId]
      );

      const goals = goalRows.map((row) => ({
        Checkin_Type_Name: row.Checkin_Type_Name,
        Quantity: row.Quantity,
        Unit_Name: row.Unit_Name,
        Interval_Name: row.Interval_Name,
        Checkin_Type_ID: row.Checkin_Type_ID,
        Unit_ID: row.Unit_ID,
        Interval_ID: row.Interval_ID,
      }));

      return {
        Customer_ID: rows[0].Customer_Number,
        Customer_Phone: rows[0].Customer_Phone,
        Records: [],
        Advices: advices,
        Goals: goals,
      };
    } catch (err) {
      console.error(
        "Error fetching checkin goal and advice ID by customer ID:",
        err.message,
        err.stack
      );
      throw err;
    }
  }

  async verifyCustomer(phone: string, password: string, name?: string): Promise<any> {
    try {
      // 通过Customer_Phone表关联查询客户信息
      const customerQuery = `
        SELECT c.ID, c.name, c.gender, c.status, c.Customer_Number as customerId, cp.Phone as phone
        FROM Customer c
        INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
      `;
      const customers = await this.customerRepository.query(customerQuery, [
        phone,
      ]);

      if (!customers || customers.length === 0) {
        throw new HttpException(
          {
            code: 404,
            message: "用户不存在",
            data: null,
          },
          HttpStatus.NOT_FOUND
        );
      }

      let targetCustomers = customers;
      if (name) {
        targetCustomers = customers.filter(c => c.name === name);
        if (targetCustomers.length === 0) {
          throw new HttpException(
            {
              code: 404, // 或者 400
              message: "未找到该姓名对应的用户",
              data: null,
            },
            HttpStatus.NOT_FOUND
          );
        }
      }

      let customer = null;
      let passwordMatched = false;
      const inputPassword = password.toUpperCase();

      // 遍历所有找到的客户，尝试匹配密码
      for (const cust of targetCustomers) {
        // 原始 customerId
        const rawCustomerId = cust.customerId;
        // 去除空格后的 customerId
        const trimmedCustomerId = rawCustomerId ? rawCustomerId.trim() : '';

        // 尝试两种取值方式：原始最后6位 和 去除空格后最后6位
        const passwordFromRaw = rawCustomerId.slice(-6).toUpperCase();
        const passwordFromTrimmed = trimmedCustomerId.slice(-6).toUpperCase();

        // 我们先试着用 trim() 后的匹配，看行不行
        if (inputPassword === passwordFromTrimmed) {
          customer = cust;
          passwordMatched = true;
          break;
        }

        // 兼容旧逻辑（如果不 trim）
        if (inputPassword === passwordFromRaw) {
          console.log(`[认证调试] 密码匹配（使用原始值）客户ID: ${cust.ID}`);
          customer = cust;
          passwordMatched = true;
          break;
        }
      }
      // 如果所有账户都不匹配密码
      if (!passwordMatched) {


        throw new HttpException(
          {
            code: 401,
            message: "密码错误",
            data: null,
          },
          HttpStatus.UNAUTHORIZED
        );
      }



      if (customer.status === 0) {
        throw new HttpException(
          {
            code: 403,
            message: "您的账户尚未获得邀请",
            data: {
              ID: customer.ID,
              name: customer.name,
              phone: customer.phone,
              gender: customer.gender,
              status: customer.status,
            },
          },
          HttpStatus.FORBIDDEN
        );
      }

      // 获取客户的最新订单和文章URL
      let articleUrl = null;
      try {
        this.logger.log(`开始查询客户 ${customer.ID} 的最新订单`);

        // 查询客户最新的订单
        const latestOrderQuery = `
          SELECT o.hospital_id, o.system_id, o.api_id, o.Order_Time
          FROM Orders o 
          WHERE o.Customer_ID = ? 
          ORDER BY o.Order_Time DESC 
          LIMIT 1
        `;
        const latestOrders = await this.customerRepository.query(
          latestOrderQuery,
          [customer.ID]
        );

        if (latestOrders && latestOrders.length > 0) {
          const latestOrder = latestOrders[0];
          this.logger.log(
            `找到最新订单: hospital_id=${latestOrder.hospital_id}, system_id=${latestOrder.system_id}, api_id=${latestOrder.api_id}`
          );

          // 根据订单信息查询对应的文章URL
          const articleUrlQuery = `
            SELECT hsa.article_url
            FROM Hospital_System_Api hsa
            WHERE hsa.hospital_id = ? 
            AND hsa.system_id = ? 
            AND hsa.ID = ?
            AND hsa.article_url IS NOT NULL
            LIMIT 1
          `;
          const articleResults = await this.customerRepository.query(
            articleUrlQuery,
            [latestOrder.hospital_id, latestOrder.system_id, latestOrder.api_id]
          );

          if (articleResults && articleResults.length > 0) {
            articleUrl = articleResults[0].article_url;
            this.logger.log(`找到文章URL: ${articleUrl}`);
          } else {
            this.logger.log(`未找到对应的文章URL`);
          }
        } else {
          this.logger.log(`客户 ${customer.ID} 没有订单记录`);
        }
      } catch (error) {
        this.logger.error(`获取文章URL时出错: ${error.message}`, error.stack);
      }

      // 返回用户信息时删除敏感字段
      delete customer.customerId;

      // 添加文章URL到返回数据
      customer.articleUrl = articleUrl;



      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`verifyCustomer 错误: ${error.message}`, error.stack);
      throw new HttpException(
        {
          code: 500,
          message: "服务器内部错误",
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取客户列表（以客户为维度，每个客户只显示最近一次体检记录）
   */
  async getCustomersByDate(
    startDate: string,
    endDate: string,
    moduleId?: string,
    doctorId?: string,
    customerName?: string,
    customerPhone?: string,
    orderType?: string,
    groupName?: string,
    bizType?: string,
    subBizType?: string,
    diagnosisName?: string,
    gender?: string,
    minAge?: string,
    maxAge?: string,
    hospitalName?: string,
    followupStatus?: string,
    examCountMin?: string,
    examCountMax?: string,
    followupTaskType?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<any> {
    try {
      const startTime = Date.now();
      this.logger.log(
        `开始查询客户列表，诊断名称: ${diagnosisName}, 时间范围: ${startDate || "不限"} - ${endDate}`
      );

      // 构建基础WHERE条件
      let whereConditions = [];
      let queryParams = [];

      // 时间筛选条件
      if (startDate) {
        whereConditions.push(
          "DATE(latest_order.Order_Time) BETWEEN DATE(?) AND DATE(?)"
        );
        queryParams.push(startDate, endDate);
      } else {
        whereConditions.push("DATE(latest_order.Order_Time) <= DATE(?)");
        queryParams.push(endDate);
      }

      // 模块筛选条件
      if (moduleId) {
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Advice a 
          WHERE a.Customer_ID = c.ID 
          AND a.Advice_Module_ID = ? 
          AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID)
        )`);
        queryParams.push(moduleId);
      }

      // 医生筛选条件
      if (doctorId) {
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Advice a 
          WHERE a.Customer_ID = c.ID 
          AND a.Advice_User_ID = ? 
          AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID)
        )`);
        queryParams.push(doctorId);
      }

      // 客户姓名筛选条件
      if (customerName) {
        whereConditions.push("c.name LIKE ?");
        queryParams.push(`%${customerName}%`);
      }

      // 客户电话筛选条件
      if (customerPhone) {
        whereConditions.push("cp.Phone LIKE ?");
        queryParams.push(`%${customerPhone}%`);
      }

      // 订单类型筛选条件
      if (orderType) {
        whereConditions.push("latest_order.Order_Type = ?");
        queryParams.push(orderType);
      }

      // 套餐名称筛选条件
      if (groupName) {
        whereConditions.push("latest_order.Check_Group_Name LIKE ?");
        queryParams.push(`%${groupName}%`);
      }

      // 体检类型筛选条件
      if (bizType) {
        whereConditions.push("latest_order.bizType LIKE ?");
        queryParams.push(`%${bizType}%`);
      }

      // 体检类别筛选条件
      if (subBizType) {
        whereConditions.push("latest_order.subBizType LIKE ?");
        queryParams.push(`%${subBizType}%`);
      }

      // 诊断名称筛选条件 - 支持逗号分隔和or/&操作符，支持叹号排除操作符
      if (diagnosisName) {
        const diagnosisCondition =
          this.buildDiagnosisSearchCondition(diagnosisName);
        whereConditions.push(diagnosisCondition.condition);
        queryParams.push(...diagnosisCondition.params);
      }

      // 性别筛选条件
      if (gender) {
        whereConditions.push("c.gender = ?");
        queryParams.push(gender);
      }

      // 年龄范围筛选条件
      if (minAge && maxAge) {
        whereConditions.push(
          "TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= ? AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= ?"
        );
        queryParams.push(parseInt(minAge), parseInt(maxAge));
        this.logger.log(`年龄筛选条件: 最小${minAge}岁, 最大${maxAge}岁`);
      }

      // 体检次数筛选条件 - 优化性能，使用JOIN而不是子查询
      let examCountJoin = "";
      if (examCountMin || examCountMax) {
        const minCount = examCountMin ? parseInt(examCountMin) : 0;
        const maxCount = examCountMax ? parseInt(examCountMax) : 999999;

        examCountJoin = `
          INNER JOIN (
            SELECT Customer_ID, COUNT(DISTINCT o_count.ID) as exam_count
            FROM Orders o_count
            GROUP BY Customer_ID
            HAVING exam_count >= ? AND exam_count <= ?
          ) exam_filter ON c.ID = exam_filter.Customer_ID
        `;

        // 注意：examCount参数将在构建最终参数时处理，不在这里添加到queryParams
        this.logger.log(
          `体检次数筛选条件: 最小${minCount}次, 最大${maxCount}次`
        );
      }

      // 医院筛选条件
      if (hospitalName) {
        whereConditions.push("hsa.name = ?");
        queryParams.push(hospitalName);
      }

      // 随访状态筛选条件
      if (followupStatus) {
        if (followupStatus === "pending") {
          whereConditions.push(`EXISTS (
            SELECT 1 FROM Followup f 
            JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id 
            WHERE f.customer_id = c.ID 
            AND fd.category = 'FOLLOWUP_STATUS' 
            AND (fd.code = 'PENDING' OR fd.name = '待随访') 
            AND f.followup_date IS NOT NULL
          )`);
        } else if (followupStatus === "today") {
          whereConditions.push(`EXISTS (
            SELECT 1 FROM Followup f 
            JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id 
            WHERE f.customer_id = c.ID 
            AND fd.category = 'FOLLOWUP_STATUS' 
            AND (fd.code = 'PENDING' OR fd.name = '待随访') 
            AND f.followup_date = CURDATE()
          )`);
        }
      }

      // 随访任务类型筛选条件
      if (followupTaskType) {
        const taskTypeIds = followupTaskType
          .split(",")
          .filter((id) => id.trim());
        if (taskTypeIds.length > 0) {
          const placeholders = taskTypeIds.map(() => "?").join(",");
          whereConditions.push(`EXISTS (
            SELECT 1 FROM Followup_Task ft_filter 
            WHERE ft_filter.customer_id = c.ID 
            AND ft_filter.dict_id IN (${placeholders})
          )`);
          queryParams.push(...taskTypeIds.map((id) => parseInt(id)));
          this.logger.log(`随访任务类型筛选条件: ${taskTypeIds.join(",")}`);
        }
      }

      const whereClause =
        whereConditions.length > 0
          ? "WHERE " + whereConditions.join(" AND ")
          : "";

      // 检查是否有复杂筛选条件
      const hasComplexFilters = whereConditions.length > 1 || examCountJoin;

      // 获取总记录数 - 优化版本
      const countStartTime = Date.now();

      let countQuery: string;
      let countParams: any[];

      if (!hasComplexFilters) {
        // 简单计数查询
        countQuery = `
          SELECT COUNT(DISTINCT Customer_ID) as total
          FROM Orders
          ${startDate ? "WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)" : "WHERE DATE(Order_Time) <= DATE(?)"} 
        `;
        countParams = startDate ? [startDate, endDate] : [endDate];
      } else {
        // 复杂计数查询
        countQuery = `
          SELECT COUNT(DISTINCT c.ID) as total
          FROM Customer c
          ${examCountJoin}
          LEFT JOIN (
            SELECT Customer_ID, MIN(Phone) AS Phone
            FROM Customer_Phone
            GROUP BY Customer_ID
          ) cp ON c.ID = cp.Customer_ID
          LEFT JOIN (
            SELECT o.Customer_ID, MAX(o.Order_Time) as max_time
            FROM Orders o
            ${startDate ? "WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)" : "WHERE DATE(o.Order_Time) <= DATE(?)"} 
            GROUP BY o.Customer_ID
          ) latest_time ON c.ID = latest_time.Customer_ID
          LEFT JOIN Orders latest_order ON c.ID = latest_order.Customer_ID AND latest_order.Order_Time = latest_time.max_time
          LEFT JOIN Hospital_System_Api hsa ON latest_order.api_id = hsa.ID
          ${whereClause}
        `;
        // 构建参数数组：examCount参数 + 时间参数 + 其他WHERE条件参数
        const examCountParams =
          examCountMin || examCountMax
            ? [
              examCountMin ? parseInt(examCountMin) : 0,
              examCountMax ? parseInt(examCountMax) : 999999,
            ]
            : [];
        const timeParams = startDate ? [startDate, endDate] : [endDate];
        countParams = [...examCountParams, ...timeParams, ...queryParams];
      }

      const countResult = await this.customerRepository.query(
        countQuery,
        countParams
      );
      const total = parseInt(countResult[0].total);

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

      // 获取分页的客户数据 - 优化版本
      const dataStartTime = Date.now();

      let dataQuery: string;
      let dataParams: any[];

      if (!hasComplexFilters) {
        // 简单查询：没有复杂过滤条件时使用优化查询
        dataQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            o.ID as latest_order_id,
            o.Order_Time as Check_Date,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            COALESCE(hsa.name, '-') as data_source_name,
            -- 体检次数
            (SELECT COUNT(DISTINCT o2.ID) FROM Orders o2 WHERE o2.Customer_ID = c.ID) as exam_count,
            -- 历史体检记录（最近3次）
            (SELECT GROUP_CONCAT(
              CONCAT(COALESCE(o3.Order_Type, '个检'), '|', DATE_FORMAT(o3.Order_Time, '%Y-%m-%d %H:%i:%s'), '|', COALESCE(o3.pkg_name, '体检套餐'))
              ORDER BY o3.Order_Time DESC SEPARATOR ';;'
            ) FROM (
              SELECT o3.Order_Type, o3.Order_Time, o3.pkg_name
              FROM Orders o3 
              WHERE o3.Customer_ID = c.ID 
              ORDER BY o3.Order_Time DESC 
              LIMIT 3
            ) o3) as exam_history,
            -- 随访任务信息（最近3个）
            (SELECT GROUP_CONCAT(
              CONCAT(COALESCE(ftd.name, '未知任务'), '|', DATE_FORMAT(ft.startDateTime, '%Y-%m-%d'), '|', ft.status)
              ORDER BY ft.startDateTime DESC SEPARATOR ';;'
            ) FROM (
              SELECT ft.startDateTime, ft.status, ft.dict_id
              FROM Followup_Task ft 
              WHERE ft.customer_id = c.ID 
              ORDER BY ft.startDateTime DESC 
              LIMIT 3
            ) ft 
            LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
            ) as followup_tasks
          FROM (
            SELECT Customer_ID, MAX(Order_Time) as max_time
            FROM Orders
            ${startDate ? "WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)" : "WHERE DATE(Order_Time) <= DATE(?)"} 
            GROUP BY Customer_ID
            ORDER BY max_time DESC
            LIMIT ? OFFSET ?
          ) latest_times
          INNER JOIN Orders o ON latest_times.Customer_ID = o.Customer_ID AND latest_times.max_time = o.Order_Time
          INNER JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN (
            SELECT Customer_ID, MIN(Phone) AS Phone
            FROM Customer_Phone
            GROUP BY Customer_ID
          ) cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          ORDER BY o.Order_Time DESC, c.ID DESC
        `;
        dataParams = [
          ...(startDate ? [startDate, endDate] : [endDate]),
          Number(limit),
          (page - 1) * limit,
        ];
      } else {
        // 复杂查询：使用简化版的原查询（移除最耗时的部分）
        dataQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            latest_order.ID as latest_order_id,
            latest_order.Order_Time as Check_Date,
            latest_order.Order_Type,
            latest_order.Check_Group_ID,
            latest_order.Check_Group_Name,
            latest_order.api_id,
            COALESCE(hsa.name, '-') as data_source_name,
            -- 体检次数（如果有体检次数筛选，直接使用JOIN的结果）
            ${examCountJoin ? "exam_filter.exam_count" : "(SELECT COUNT(DISTINCT o2.ID) FROM Orders o2 WHERE o2.Customer_ID = c.ID)"} as exam_count,
            -- 历史体检记录（最近3次）
            (SELECT GROUP_CONCAT(
              CONCAT(COALESCE(o3.Order_Type, '个检'), '|', DATE_FORMAT(o3.Order_Time, '%Y-%m-%d %H:%i:%s'), '|', COALESCE(o3.pkg_name, '体检套餐'))
              ORDER BY o3.Order_Time DESC SEPARATOR ';;'
            ) FROM (
              SELECT o3.Order_Type, o3.Order_Time, o3.pkg_name
              FROM Orders o3 
              WHERE o3.Customer_ID = c.ID 
              ORDER BY o3.Order_Time DESC 
              LIMIT 3
            ) o3) as exam_history,
            -- 随访任务信息（最近3个）
            (SELECT GROUP_CONCAT(
              CONCAT(COALESCE(ftd.name, '未知任务'), '|', DATE_FORMAT(ft.startDateTime, '%Y-%m-%d'), '|', ft.status)
              ORDER BY ft.startDateTime DESC SEPARATOR ';;'
            ) FROM (
              SELECT ft.startDateTime, ft.status, ft.dict_id
              FROM Followup_Task ft 
              WHERE ft.customer_id = c.ID 
              ORDER BY ft.startDateTime DESC 
              LIMIT 3
            ) ft 
            LEFT JOIN Followup_Task_Dict ftd ON ft.dict_id = ftd.id
            ) as followup_tasks
          FROM Customer c
          ${examCountJoin}
          LEFT JOIN (
            SELECT Customer_ID, MIN(Phone) AS Phone
            FROM Customer_Phone
            GROUP BY Customer_ID
          ) cp ON c.ID = cp.Customer_ID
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
              ${startDate ? "WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)" : "WHERE DATE(Order_Time) <= DATE(?)"} 
              GROUP BY Customer_ID
            ) latest_time ON o.Customer_ID = latest_time.Customer_ID AND o.Order_Time = latest_time.max_time
          ) latest_order ON c.ID = latest_order.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON latest_order.api_id = hsa.ID
          ${whereClause}
          ORDER BY latest_order.Order_Time DESC, c.ID DESC
          LIMIT ? OFFSET ?
        `;
        // 构建参数数组：examCount参数 + 时间参数 + 其他WHERE条件参数 + 分页参数
        const examCountParams =
          examCountMin || examCountMax
            ? [
              examCountMin ? parseInt(examCountMin) : 0,
              examCountMax ? parseInt(examCountMax) : 999999,
            ]
            : [];
        const timeParams = startDate ? [startDate, endDate] : [endDate];
        dataParams = [
          ...examCountParams,
          ...timeParams,
          ...queryParams,
          Number(limit),
          (page - 1) * limit,
        ];
      }

      const baseResult = await this.customerRepository.query(
        dataQuery,
        dataParams
      );
      this.logger.log(`基础数据查询耗时: ${Date.now() - dataStartTime}ms`);

      if (baseResult.length === 0) {
        this.logger.log(`总查询耗时: ${Date.now() - startTime}ms`);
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

      // 第二步：并行获取诊断和建议信息（仅针对当前页的客户）
      const customerIds = baseResult.map((r) => r.ID);
      const orderIds = baseResult
        .map((r) => r.latest_order_id)
        .filter((id) => id);

      const [diagnosisData, adviceData] = await Promise.all([
        // 获取诊断信息
        orderIds.length > 0
          ? this.customerRepository.query(
            `
          SELECT 
            o.Customer_ID,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
          FROM Orders o
          LEFT JOIN Order_Summary os ON o.ID = os.OrderID
          LEFT JOIN Summary s ON os.SummaryID = s.ID
          WHERE o.ID IN (${orderIds.map(() => "?").join(",")})
          GROUP BY o.Customer_ID
        `,
            orderIds
          )
          : Promise.resolve([]),

        // 获取建议信息
        customerIds.length > 0
          ? this.customerRepository.query(
            `
          SELECT 
            a.Customer_ID,
            a.Advice_Module_ID,
            a.Advice_User_ID,
            a.Assign_User_ID,
            a.AI_Created,
            am.name as AdviceModuleName,
            u1.Name as managerName,
            u2.Name as doctorName
          FROM Advice a
          LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON a.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
          WHERE a.Customer_ID IN (${customerIds.map(() => "?").join(",")})
          AND a.datetime = (
            SELECT MAX(datetime) 
            FROM Advice a2 
            WHERE a2.Customer_ID = a.Customer_ID
          )
        `,
            customerIds
          )
          : Promise.resolve([]),
      ]);

      // 创建数据映射以便快速查找
      const diagnosisMap = new Map();
      diagnosisData.forEach((d) => {
        diagnosisMap.set(d.Customer_ID, d.diagnosisNames || "-");
      });

      const adviceMap = new Map();
      adviceData.forEach((a) => {
        adviceMap.set(a.Customer_ID, {
          Advice_Module_ID: a.Advice_Module_ID,
          Advice_User_ID: a.Advice_User_ID,
          Assign_User_ID: a.Assign_User_ID,
          ai_created: a.AI_Created === 1,
          AdviceModuleName: a.AdviceModuleName,
          managerName: a.managerName || "-",
          doctorName: a.doctorName || "-",
          manager_debug: {
            id: a.Assign_User_ID || 0,
            name: a.managerName || "未知",
            username: "未知",
            phone: "未知",
            role: "manager",
            assign_user_id: a.Assign_User_ID || 0,
          },
          doctor_debug: {
            id: a.Advice_User_ID || 0,
            name: a.doctorName || "未知",
            username: "未知",
            phone: "未知",
            role: "doctor",
            advice_user_id: a.Advice_User_ID || 0,
          },
        });
      });

      // 合并数据
      const result = baseResult.map((base) => {
        const advice = adviceMap.get(base.ID) || {
          Advice_Module_ID: null,
          Advice_User_ID: null,
          Assign_User_ID: null,
          ai_created: false,
          AdviceModuleName: null,
          managerName: "-",
          doctorName: "-",
          manager_debug: {
            id: 0,
            name: "未知",
            username: "未知",
            phone: "未知",
            role: "manager",
            assign_user_id: 0,
          },
          doctor_debug: {
            id: 0,
            name: "未知",
            username: "未知",
            phone: "未知",
            role: "doctor",
            advice_user_id: 0,
          },
        };

        return {
          ...base,
          diagnosisNames: diagnosisMap.get(base.ID) || "-",
          ...advice,
          followup_info: null, // 简化随访信息，提升性能
        };
      });

      this.logger.log(`数据处理完成，共查询到 ${result.length} 条记录`);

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
      console.error("Error in getCustomersByDate:", error);
      this.logger.error(`客户查询失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 搜索客户 - 根据姓名或手机号搜索
   */
  async searchCustomers(keyword: string, limit: number = 10): Promise<any[]> {
    try {
      // 参数验证
      if (!keyword || typeof keyword !== "string" || keyword.trim() === "") {
        this.logger.log("搜索关键词为空，返回空结果");
        return [];
      }

      // 确保 limit 是有效的数字，并转换为整数
      const validLimit = Math.floor(
        Math.max(1, Math.min(isNaN(limit) ? 10 : limit, 100))
      );

      this.logger.log(
        `搜索客户，关键词: "${keyword}", 限制: ${validLimit} (类型: ${typeof validLimit})`
      );

      // 使用原生SQL查询，但使用参数化查询避免注入
      const searchPattern = `%${keyword.trim()}%`;

      this.logger.log(`搜索模式: "${searchPattern}"`);

      const result = await this.customerRepository.manager.query(
        `
        SELECT DISTINCT
          c.ID as id,
          c.name,
          cp.Phone as phone,
          c.Customer_Number as idCard,
          c.gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) as age
        FROM Customer c
          LEFT JOIN (
            SELECT Customer_ID, MIN(Phone) AS Phone
            FROM Customer_Phone
            GROUP BY Customer_ID
          ) cp ON c.ID = cp.Customer_ID
        WHERE c.name IS NOT NULL
        AND (c.name LIKE ? OR cp.Phone LIKE ?)
        ORDER BY c.name ASC
        LIMIT ?
      `,
        [searchPattern, searchPattern, validLimit]
      );

      this.logger.log(`搜索到 ${result.length} 个客户`);
      return result || [];
    } catch (error) {
      this.logger.error(`搜索客户失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 构建诊断结果搜索条件
   * 支持逗号分隔（或关系）、or/& 操作符和叹号排除操作符
   * @param diagnosisName 诊断名称搜索条件
   * @returns 包含SQL条件和参数的对象
   */
  private buildDiagnosisSearchCondition(diagnosisName: string): {
    condition: string;
    params: string[];
  } {
    const trimmedDiagnosis = diagnosisName.trim();

    // 检查是否包含 #无异常 符号，意图：筛选“无异常/未见异常/无诊断”的客户（即没有阳性诊断）
    if (trimmedDiagnosis.includes("#无异常")) {
      const cleanQuery = trimmedDiagnosis.replace(/#无异常/g, "").trim();
      const baseCondition = cleanQuery
        ? this.buildDiagnosisSearchCondition(cleanQuery)
        : { condition: "1=1", params: [] };

      // 定义存在阳性诊断的子查询（用于取反）
      const existsAbnormalCondition = `EXISTS (
        SELECT 1 FROM Order_Summary os_exclude 
        JOIN Summary s_exclude ON os_exclude.SummaryID = s_exclude.ID 
        WHERE os_exclude.OrderID = latest_order.ID 
        AND s_exclude.diagnosisName IS NOT NULL 
        AND s_exclude.diagnosisName != '' 
        AND s_exclude.diagnosisName != '正常'
        AND s_exclude.diagnosisName NOT LIKE '%无异常%'
        AND s_exclude.diagnosisName NOT LIKE '%未见异常%'
      )`;

      // 我们需要筛选出“没有阳性诊断”的订单，因此对存在阳性诊断的条件取反（NOT EXISTS）
      const noAbnormalCondition = `NOT (${existsAbnormalCondition})`;

      if (baseCondition.condition !== "1=1") {
        return {
          condition: `(${baseCondition.condition}) AND ${noAbnormalCondition}`,
          params: baseCondition.params,
        };
      } else {
        return {
          condition: noAbnormalCondition,
          params: [],
        };
      }
    }

    // 分离包含条件和排除条件
    const { includeTerms, excludeTerms } =
      this.parseIncludeExcludeTerms(trimmedDiagnosis);

    const conditions: string[] = [];
    const params: string[] = [];

    // 构建包含条件
    if (includeTerms.length > 0) {
      const includeStr = includeTerms.join(",");
      const includeCondition = this.buildConditionForTerms(includeStr);
      conditions.push(`(${includeCondition.condition})`);
      params.push(...includeCondition.params);
    }

    // 构建排除条件（如果有排除条件，排除逻辑优先）
    if (excludeTerms.length > 0) {
      const excludeConditions = excludeTerms.map(
        () =>
          `NOT EXISTS (
          SELECT 1 FROM Order_Summary os_exclude 
          JOIN Summary s_exclude ON os_exclude.SummaryID = s_exclude.ID 
          WHERE os_exclude.OrderID = latest_order.ID 
          AND s_exclude.diagnosisName LIKE ?
        )`
      );
      conditions.push(`(${excludeConditions.join(" AND ")})`);
      params.push(...excludeTerms.map((term) => `%${term}%`));
    }

    // 如果没有任何条件，返回总是为真的条件
    if (conditions.length === 0) {
      return { condition: "1=1", params: [] };
    }

    // 合并条件：包含条件 AND 排除条件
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
    // 按照逗号或中文逗号分割
    const terms = text
      .split(/[,，]/)
      .map((term) => term.trim())
      .filter((term) => term.length > 0);

    for (const term of terms) {
      if (mode === "exclude") {
        excludeTerms.push(term);
      } else {
        includeTerms.push(term);
      }
    }
  }

  /**
   * 为一组搜索词构建条件
   */
  private buildConditionForTerms(termsString: string): {
    condition: string;
    params: string[];
  } {
    // 检查是否包含 or 或 & 操作符
    if (termsString.includes(" or ") || termsString.includes(" OR ")) {
      return this.buildOrCondition(termsString);
    } else if (termsString.includes("&") || termsString.includes(" AND ")) {
      return this.buildAndCondition(termsString);
    } else if (termsString.includes(",") || termsString.includes("，")) {
      // 默认逗号分隔为或关系
      return this.buildCommaSeparatedCondition(termsString);
    } else {
      // 单个关键词搜索
      return this.buildSingleCondition(termsString);
    }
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
        WHERE os2.OrderID = latest_order.ID 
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
        WHERE os${index + 2}.OrderID = latest_order.ID 
        AND s${index + 2}.diagnosisName LIKE ?
      )`
    );

    return {
      condition: `(${conditions.join(" AND ")})`,
      params: keywords.map((k) => `%${k}%`),
    };
  }

  /**
   * 构建逗号分隔条件（默认为或关系）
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
        WHERE os2.OrderID = latest_order.ID 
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
        WHERE os2.OrderID = latest_order.ID 
        AND s2.diagnosisName LIKE ?
      )`,
      params: [`%${diagnosisName}%`],
    };
  }

  /**
   * 导出客户列表到Excel
   */
  async exportCustomersToExcel(filters: {
    startDate?: string;
    endDate?: string;
    moduleId?: string;
    doctorId?: string;
    customerName?: string;
    customerPhone?: string;
    orderType?: string;
    groupName?: string;
    bizType?: string;
    subBizType?: string;
    diagnosisName?: string;
    gender?: string;
    minAge?: string;
    maxAge?: string;
    hospitalName?: string;
    followupStatus?: string;
    examCountMin?: string;
    examCountMax?: string;
    followupTaskType?: string;
  }): Promise<Buffer> {
    const startTime = Date.now();
    let totalRecords = 0;

    try {
      this.logger.log("开始导出客户列表到Excel");

      // 确保导出使用和页面完全相同的查询逻辑
      // 使用10条记录进行估算，而不是1条，获得更准确的统计
      const estimateResult = await this.getCustomersByDate(
        filters.startDate,
        filters.endDate,
        filters.moduleId,
        filters.doctorId,
        filters.customerName,
        filters.customerPhone,
        filters.orderType,
        filters.groupName,
        filters.bizType,
        filters.subBizType,
        filters.diagnosisName,
        filters.gender,
        filters.minAge,
        filters.maxAge,
        filters.hospitalName,
        filters.followupStatus,
        filters.examCountMin,
        filters.examCountMax,
        filters.followupTaskType,
        1,
        10 // 获取10条数据用于估算，更准确
      );

      const estimatedTotal = estimateResult.pagination?.total || 0;
      totalRecords = estimatedTotal;

      this.logger.log(
        `数据总量估算 - 使用查询条件: startDate=${filters.startDate}, endDate=${filters.endDate}, 其他筛选条件数量: ${Object.values(filters).filter((v) => v && v !== "").length - 2}`
      );
      this.logger.log(`估算结果: ${estimatedTotal} 条记录`);

      // 设置导出限制
      const MAX_EXPORT_RECORDS = 50000; // 最大导出5万条记录
      if (totalRecords > MAX_EXPORT_RECORDS) {
        throw new Error(
          `数据量过大，当前查询结果有 ${totalRecords} 条记录，超过最大导出限制 ${MAX_EXPORT_RECORDS} 条。请增加筛选条件以减少数据量。`
        );
      }

      if (totalRecords === 0) {
        throw new Error("没有找到符合条件的数据，请检查筛选条件。");
      }

      this.logger.log(`预计导出 ${totalRecords} 条记录`);

      // 创建工作簿
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "健康管理系统";
      workbook.created = new Date();
      workbook.modified = new Date();

      // 创建工作表
      const worksheet = workbook.addWorksheet("客户列表");

      // 设置列定义
      worksheet.columns = [
        { header: "序号", key: "serialNumber", width: 8 },
        { header: "客户姓名", key: "name", width: 15 },
        { header: "手机号", key: "phone", width: 15 },
        { header: "性别", key: "gender", width: 8 },
        { header: "年龄", key: "age", width: 8 },
        { header: "出生日期", key: "birthday", width: 12 },
        { header: "最新体检时间", key: "checkDate", width: 20 },
        { header: "最新订单类型", key: "orderType", width: 15 },
        { header: "体检次数", key: "examCount", width: 10 },
        { header: "历史体检记录", key: "examHistory", width: 50 },
        { header: "随访任务", key: "followupTasks", width: 50 },
        { header: "团检组织", key: "groupName", width: 20 },
        { header: "数据来源", key: "dataSource", width: 20 },
        { header: "诊断结果", key: "diagnosisNames", width: 50 },
        { header: "健康管理模块", key: "adviceModule", width: 20 },
        { header: "客户ID", key: "customerId", width: 12 },
      ];

      // 设置表头样式
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: "FFFFFF" } };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "366092" },
      };
      headerRow.alignment = { horizontal: "center", vertical: "middle" };
      headerRow.height = 25;

      // 分批获取所有数据（避免内存问题）
      const batchSize = 1000;
      let currentPage = 1;
      let hasMoreData = true;
      let serialNumber = 1;

      while (hasMoreData) {
        this.logger.log(`正在导出第 ${currentPage} 批数据...`);

        const result = await this.getCustomersByDate(
          filters.startDate,
          filters.endDate,
          filters.moduleId,
          filters.doctorId,
          filters.customerName,
          filters.customerPhone,
          filters.orderType,
          filters.groupName,
          filters.bizType,
          filters.subBizType,
          filters.diagnosisName,
          filters.gender,
          filters.minAge,
          filters.maxAge,
          filters.hospitalName,
          filters.followupStatus,
          filters.examCountMin,
          filters.examCountMax,
          filters.followupTaskType,
          currentPage,
          batchSize
        );

        if (!result.data || result.data.length === 0) {
          hasMoreData = false;
          break;
        }

        // 处理当前批次的数据
        for (const customer of result.data) {
          // 计算年龄
          let age = "";
          if (customer.birthday) {
            const birthDate = new Date(customer.birthday);
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (
              monthDiff < 0 ||
              (monthDiff === 0 && today.getDate() < birthDate.getDate())
            ) {
              calculatedAge--;
            }
            age = calculatedAge + "岁";
          }

          // 格式化性别
          let genderDisplay = customer.gender || "";
          if (genderDisplay === "M" || genderDisplay === "m") {
            genderDisplay = "男";
          } else if (genderDisplay === "F" || genderDisplay === "f") {
            genderDisplay = "女";
          }

          // 格式化体检时间
          let checkDate = "";
          if (customer.Check_Date) {
            try {
              const date = new Date(customer.Check_Date);
              if (!isNaN(date.getTime())) {
                checkDate = date.toISOString().slice(0, 19).replace("T", " ");
              }
            } catch (e) {
              checkDate = customer.Check_Date.toString();
            }
          }

          // 格式化出生日期
          let birthday = "";
          if (customer.birthday) {
            try {
              const date = new Date(customer.birthday);
              if (!isNaN(date.getTime())) {
                birthday = date.toISOString().slice(0, 10);
              }
            } catch (e) {
              birthday = customer.birthday.toString();
            }
          }

          // 完整显示诊断结果（每个诊断换行显示）
          let fullDiagnosisNames = customer.diagnosisNames || "";
          if (fullDiagnosisNames && fullDiagnosisNames !== "-") {
            // 将各种分隔符替换为换行符
            fullDiagnosisNames = fullDiagnosisNames
              .split(/[，,、；;]/)
              .filter((d) => d.trim())
              .map((d) => d.trim())
              .join("\n");
          }

          // 处理历史体检记录
          let examHistoryDisplay = "";
          if (customer.exam_history) {
            const historyItems = customer.exam_history
              .split(";;")
              .filter((item) => item.trim());
            examHistoryDisplay = historyItems
              .map((item) => {
                const [orderType, date, groupName] = item.split("|");
                return `${date} ${orderType || ""} ${groupName || ""}`.trim();
              })
              .join("\n");
          }

          // 处理随访任务数据
          let followupTasksDisplay = "-";
          if (customer.followup_tasks) {
            followupTasksDisplay = customer.followup_tasks
              .split(";;")
              .map((task) => {
                const [name, date, status] = task.split("|");
                const statusText =
                  status === "completed"
                    ? "已完成"
                    : status === "processing"
                      ? "进行中"
                      : "待处理";
                return `${date} ${name} ${statusText}`;
              })
              .join("\n");
          }

          // 添加行数据
          const row = worksheet.addRow({
            serialNumber: serialNumber++,
            name: customer.name || "",
            phone: customer.phone || "",
            gender: genderDisplay,
            age: age,
            birthday: birthday,
            checkDate: checkDate,
            orderType: customer.Order_Type || "",
            examCount: customer.exam_count || 0,
            examHistory: examHistoryDisplay,
            followupTasks: followupTasksDisplay,
            groupName: customer.Check_Group_Name || "",
            dataSource: customer.data_source_name || "",
            diagnosisNames: fullDiagnosisNames,
            adviceModule: customer.AdviceModuleName || "",
            customerId: customer.ID || customer.Customer_ID || "",
          });
        }

        // 检查是否还有更多数据
        if (
          result.data.length < batchSize ||
          currentPage >= (result.pagination?.totalPages || 1)
        ) {
          hasMoreData = false;
        } else {
          currentPage++;
        }
      }

      // 设置数据行样式
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          // 跳过表头
          row.alignment = { horizontal: "left", vertical: "top" };

          let maxLineCount = 1;

          // 检查历史体检记录列是否需要增加行高
          const examHistoryCell = row.getCell(10); // 历史体检记录是第10列
          const examHistoryValue = examHistoryCell.value;
          if (
            examHistoryValue &&
            typeof examHistoryValue === "string" &&
            examHistoryValue.includes("\n")
          ) {
            const lineCount = (examHistoryValue.match(/\n/g) || []).length + 1;
            maxLineCount = Math.max(maxLineCount, lineCount);
            examHistoryCell.alignment = {
              horizontal: "left",
              vertical: "top",
              wrapText: true,
            };
          }

          // 检查随访任务列是否需要增加行高
          const followupTasksCell = row.getCell(11); // 随访任务是第11列
          const followupTasksValue = followupTasksCell.value;
          if (
            followupTasksValue &&
            typeof followupTasksValue === "string" &&
            followupTasksValue.includes("\n")
          ) {
            const lineCount =
              (followupTasksValue.match(/\n/g) || []).length + 1;
            maxLineCount = Math.max(maxLineCount, lineCount);
            followupTasksCell.alignment = {
              horizontal: "left",
              vertical: "top",
              wrapText: true,
            };
          }

          // 检查诊断结果列是否需要增加行高
          const diagnosisCell = row.getCell(14); // 诊断结果是第14列
          const diagnosisValue = diagnosisCell.value;
          if (
            diagnosisValue &&
            typeof diagnosisValue === "string" &&
            diagnosisValue.includes("\n")
          ) {
            const lineCount = (diagnosisValue.match(/\n/g) || []).length + 1;
            maxLineCount = Math.max(maxLineCount, lineCount);
            diagnosisCell.alignment = {
              horizontal: "left",
              vertical: "top",
              wrapText: true,
            };
          }

          // 设置行高（取最大行数）
          row.height = Math.max(20, maxLineCount * 18);

          // 设置奇偶行背景色
          if (rowNumber % 2 === 0) {
            row.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "F8F9FA" },
            };
          }
        }
      });

      // 添加边框
      worksheet.eachRow((row, rowNumber) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        });
      });

      // 冻结首行
      worksheet.views = [{ state: "frozen", ySplit: 1 }];

      // 添加筛选条件说明工作表
      const conditionsSheet = workbook.addWorksheet("导出条件");
      conditionsSheet.columns = [
        { header: "筛选条件", key: "condition", width: 20 },
        { header: "筛选值", key: "value", width: 30 },
      ];

      // 添加筛选条件数据
      const conditionsData = [
        { condition: "导出时间", value: new Date().toLocaleString("zh-CN") },
        { condition: "开始日期", value: filters.startDate || "不限" },
        { condition: "结束日期", value: filters.endDate || "不限" },
        { condition: "客户姓名", value: filters.customerName || "不限" },
        { condition: "手机号", value: filters.customerPhone || "不限" },
        { condition: "性别", value: filters.gender || "不限" },
        { condition: "最小年龄", value: filters.minAge || "不限" },
        { condition: "最大年龄", value: filters.maxAge || "不限" },
        { condition: "订单类型", value: filters.orderType || "不限" },
        {
          condition: "体检次数范围",
          value: `${filters.examCountMin || "不限"} - ${filters.examCountMax || "不限"}`,
        },
        { condition: "团检组织", value: filters.groupName || "不限" },
        { condition: "诊断结果", value: filters.diagnosisName || "不限" },
        { condition: "医院名称", value: filters.hospitalName || "不限" },
      ];

      conditionsData.forEach((item) => {
        conditionsSheet.addRow(item);
      });

      // 设置条件表样式
      const conditionsHeaderRow = conditionsSheet.getRow(1);
      conditionsHeaderRow.font = { bold: true };
      conditionsHeaderRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "E9ECEF" },
      };

      // 生成Excel缓冲区
      const buffer = await workbook.xlsx.writeBuffer();

      const duration = (Date.now() - startTime) / 1000;
      const fileSize = (Buffer.byteLength(buffer) / 1024 / 1024).toFixed(2);
      const actualRecords = serialNumber - 1;

      this.logger.log(
        `Excel导出完成 - 预估记录数: ${totalRecords}, 实际导出: ${actualRecords}, 文件大小: ${fileSize}MB, 耗时: ${duration.toFixed(2)}秒`
      );

      // 如果实际记录数与预估不同，记录详细日志
      if (actualRecords !== totalRecords) {
        this.logger.warn(
          `导出数据量差异 - 预估: ${totalRecords}条, 实际: ${actualRecords}条, 差异: ${actualRecords - totalRecords}条`
        );
        this.logger.warn(
          `可能原因: 1) 数据在导出过程中发生变化 2) 分页统计与分批查询的逻辑差异 3) 数据库事务隔离级别差异`
        );

        // 更新totalRecords为实际记录数，以便在工作簿属性中显示正确的数量
        totalRecords = actualRecords;
      }

      // 添加操作统计信息到工作簿属性
      workbook.company = `导出统计: ${actualRecords}条记录, ${fileSize}MB, ${duration.toFixed(2)}秒`;

      return buffer as any;
    } catch (error) {
      const duration = (Date.now() - startTime) / 1000;
      this.logger.error(
        `导出客户列表到Excel失败 (耗时: ${duration.toFixed(2)}秒):`,
        error
      );

      // 根据错误类型提供更友好的错误信息
      if (error.message.includes("数据量过大")) {
        throw new Error(error.message);
      } else if (error.message.includes("没有找到符合条件的数据")) {
        throw new Error(error.message);
      } else if (error.code === "ECONNRESET" || error.code === "ETIMEDOUT") {
        throw new Error("数据库连接超时，请稍后重试或减少查询范围。");
      } else if (
        error.message.includes("memory") ||
        error.message.includes("ENOMEM")
      ) {
        throw new Error("内存不足，请减少导出的数据量。");
      } else {
        throw new Error(
          `导出失败: ${error.message || "未知错误，请联系系统管理员。"}`
        );
      }
    }
  }

  /**
   * 获取客户完整体检记录
   */
  async getCustomerExamHistory(customerId: number): Promise<string> {
    this.logger.log(`获取客户 ${customerId} 的完整体检记录`);

    try {
      const query = `
        SELECT GROUP_CONCAT(
          CONCAT(COALESCE(o.Order_Type, '个检'), '|', DATE_FORMAT(o.Order_Time, '%Y-%m-%d %H:%i:%s'), '|', COALESCE(o.pkg_name, '体检套餐'))
          ORDER BY o.Order_Time DESC SEPARATOR ';;'
        ) as exam_history
        FROM Orders o 
        WHERE o.Customer_ID = ? 
        ORDER BY o.Order_Time DESC
      `;

      const result = await this.connection.query(query, [customerId]);

      if (result && result.length > 0) {
        return result[0].exam_history || "";
      }

      return "";
    } catch (error) {
      this.logger.error(`获取客户体检记录失败:`, error);
      throw new Error(`获取客户体检记录失败: ${error.message}`);
    }
  }

  /**
   * 更新客户企业微信设置
   */
  async updateEnterpriseWechatSetting(
    customerId: number,
    hasEnterpriseWechat: boolean
  ): Promise<any> {
    this.logger.log(
      `更新客户 ${customerId} 的企业微信设置: ${hasEnterpriseWechat}`
    );

    try {
      // 首先检查字段是否存在，如果不存在则创建
      await this.ensureEnterpriseWechatField();

      const query = `
        UPDATE Customers 
        SET has_enterprise_wechat = ? 
        WHERE ID = ?
      `;

      const result = await this.connection.query(query, [
        hasEnterpriseWechat ? 1 : 0,
        customerId,
      ]);

      if (result.affectedRows === 0) {
        throw new Error("客户不存在或更新失败");
      }

      return {
        success: true,
        customerId: customerId,
        hasEnterpriseWechat: hasEnterpriseWechat,
        message: "企业微信设置更新成功",
      };
    } catch (error) {
      this.logger.error(`更新客户企业微信设置失败:`, error);
      throw new Error(`更新客户企业微信设置失败: ${error.message}`);
    }
  }

  /**
   * 更新客户基本信息
   */
  async updateCustomerBasicInfo(
    customerId: number,
    updateData: any
  ): Promise<any> {
    this.logger.log(`更新客户 ${customerId} 的基本信息`);

    try {
      // 开始事务
      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // 1. 验证身份证号唯一性（如果提供了新的身份证号）
        if (updateData.customerNumber) {
          const existingCustomer = await queryRunner.query(
            "SELECT ID FROM Customer WHERE Customer_Number = ? AND ID != ?",
            [updateData.customerNumber, customerId]
          );

          if (existingCustomer.length > 0) {
            throw new Error("身份证号已存在，请使用其他身份证号");
          }
        }

        // 2. 手机号不再验证全局唯一性，允许不同客户使用相同手机号
        // 只在 Customer_Phone 表中管理手机号

        // 3. 更新Customer表的基本信息
        const customerUpdateFields = [];
        const customerUpdateValues = [];

        if (updateData.name) {
          customerUpdateFields.push("name = ?");
          customerUpdateValues.push(updateData.name);
        }

        if (updateData.gender) {
          customerUpdateFields.push("gender = ?");
          customerUpdateValues.push(updateData.gender);
        }

        if (updateData.birthday) {
          customerUpdateFields.push("birthday = ?");
          customerUpdateValues.push(updateData.birthday);
        }

        if (updateData.customerNumber) {
          customerUpdateFields.push("Customer_Number = ?");
          customerUpdateValues.push(updateData.customerNumber);
        }

        if (updateData.email !== undefined) {
          customerUpdateFields.push("email = ?");
          customerUpdateValues.push(updateData.email);
        }

        if (updateData.address !== undefined) {
          customerUpdateFields.push("address = ?");
          customerUpdateValues.push(updateData.address);
        }

        if (updateData.occupation !== undefined) {
          customerUpdateFields.push("occupation = ?");
          customerUpdateValues.push(updateData.occupation);
        }

        if (updateData.maritalStatus !== undefined) {
          // 将中文婚姻状况转换为数字
          let maritalStatusValue = null;
          switch (updateData.maritalStatus) {
            case "未婚":
              maritalStatusValue = 1;
              break;
            case "已婚":
              maritalStatusValue = 2;
              break;
            case "离异":
              maritalStatusValue = 3;
              break;
            case "丧偶":
              maritalStatusValue = 4;
              break;
            default:
              maritalStatusValue = 0; // 未知
          }
          customerUpdateFields.push("marital_status = ?");
          customerUpdateValues.push(maritalStatusValue);
        }

        if (updateData.bloodType !== undefined) {
          customerUpdateFields.push("blood_type = ?");
          customerUpdateValues.push(updateData.bloodType);
        }

        if (updateData.emergencyContact !== undefined) {
          customerUpdateFields.push("emergency_contact = ?");
          customerUpdateValues.push(updateData.emergencyContact);
        }

        if (updateData.emergencyPhone !== undefined) {
          customerUpdateFields.push("emergency_phone = ?");
          customerUpdateValues.push(updateData.emergencyPhone);
        }

        if (updateData.insuranceType !== undefined) {
          // 将医保类型字符串转换为数字
          let insuranceTypeValue = null;
          switch (updateData.insuranceType) {
            case "1":
            case "城镇职工基本医疗保险":
              insuranceTypeValue = 1;
              break;
            case "2":
            case "城镇居民基本医疗保险":
              insuranceTypeValue = 2;
              break;
            case "3":
            case "新型农村合作医疗":
              insuranceTypeValue = 3;
              break;
            case "4":
            case "商业医疗保险":
              insuranceTypeValue = 4;
              break;
            case "5":
            case "其他":
              insuranceTypeValue = 5;
              break;
            default:
              insuranceTypeValue = null; // 未知或未选择
          }
          customerUpdateFields.push("insurance_type = ?");
          customerUpdateValues.push(insuranceTypeValue);
        }

        // 执行Customer表更新
        if (customerUpdateFields.length > 0) {
          customerUpdateValues.push(customerId);
          const customerUpdateQuery = `UPDATE Customer SET ${customerUpdateFields.join(", ")} WHERE ID = ?`;
          await queryRunner.query(customerUpdateQuery, customerUpdateValues);
        }

        // 4. 更新Customer_Phone表的手机号
        if (updateData.phone) {
          // 先检查是否已存在该客户的手机号记录
          const existingPhoneRecord = await queryRunner.query(
            "SELECT ID FROM Customer_Phone WHERE Customer_ID = ?",
            [customerId]
          );

          if (existingPhoneRecord.length > 0) {
            // 更新现有记录
            await queryRunner.query(
              "UPDATE Customer_Phone SET Phone = ? WHERE Customer_ID = ?",
              [updateData.phone, customerId]
            );
          } else {
            // 插入新记录
            await queryRunner.query(
              "INSERT INTO Customer_Phone (Customer_ID, Phone) VALUES (?, ?)",
              [customerId, updateData.phone]
            );
          }
        }

        // 5. 更新身高体重到Physical_Exam_Record表（如果提供了）
        if (
          updateData.height !== undefined ||
          updateData.weight !== undefined
        ) {
          // 获取客户最新的体检记录
          const latestExamQuery = `
            SELECT ID FROM Physical_Exam_Record 
            WHERE Customer_ID = ? 
            ORDER BY exam_date DESC 
            LIMIT 1
          `;
          const latestExam = await queryRunner.query(latestExamQuery, [
            customerId,
          ]);

          if (latestExam.length > 0) {
            const examUpdateFields = [];
            const examUpdateValues = [];

            if (updateData.height !== undefined) {
              examUpdateFields.push("height = ?");
              examUpdateValues.push(updateData.height);
            }

            if (updateData.weight !== undefined) {
              examUpdateFields.push("weight = ?");
              examUpdateValues.push(updateData.weight);
            }

            if (examUpdateFields.length > 0) {
              examUpdateValues.push(latestExam[0].ID);
              const examUpdateQuery = `UPDATE Physical_Exam_Record SET ${examUpdateFields.join(", ")} WHERE ID = ?`;
              await queryRunner.query(examUpdateQuery, examUpdateValues);
            }
          }
        }

        // 提交事务
        await queryRunner.commitTransaction();

        // 返回更新后的客户信息
        const updatedProfile = await this.getCustomerProfileById(customerId);

        this.logger.log(`客户 ${customerId} 基本信息更新成功`);
        return {
          success: true,
          message: "客户基本信息更新成功",
          data: updatedProfile,
        };
      } catch (error) {
        // 回滚事务
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        // 释放连接
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(`更新客户基本信息失败:`, error);
      throw new Error(`更新客户基本信息失败: ${error.message}`);
    }
  }

  /**
   * 确保企业微信字段存在
   */
  private async ensureEnterpriseWechatField(): Promise<void> {
    try {
      // 检查字段是否存在
      const checkQuery = `
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'Customers' 
        AND COLUMN_NAME = 'has_enterprise_wechat'
      `;

      const result = await this.connection.query(checkQuery);

      if (result.length === 0) {
        // 字段不存在，创建字段
        this.logger.log("添加 has_enterprise_wechat 字段到 Customers 表");
        const alterQuery = `
          ALTER TABLE Customers 
          ADD COLUMN has_enterprise_wechat TINYINT(1) DEFAULT 0 COMMENT '是否添加企业微信'
        `;

        await this.connection.query(alterQuery);
        this.logger.log("has_enterprise_wechat 字段添加成功");
      }
    } catch (error) {
      this.logger.error("确保企业微信字段存在失败:", error);
      // 如果字段创建失败，不抛出错误，因为可能字段已存在但查询失败
    }
  }
}
