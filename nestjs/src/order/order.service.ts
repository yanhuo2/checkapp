import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Order } from './entities/order.entity';
import { PaginatedResponseDto } from './dto/pagination.dto';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 15 * 60 * 1000; // 15分钟缓存

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly connection: Connection,
  ) {}

  async create(order: Partial<Order>): Promise<Order> {
    const newOrder = this.orderRepository.create(order);
    return this.orderRepository.save(newOrder);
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
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      const startTime = Date.now();
      this.logger.log(`开始查询订单，诊断名称: ${diagnosisName}, 时间范围: ${startDate} - ${endDate}`);

      // 构建基本的SQL查询条件
      let whereConditions = `o.Order_Time BETWEEN ? AND ?`;
      const queryParams = [`${startDate} 00:00:00`, `${endDate} 23:59:59`];

      // 添加customer表的条件
      const customerConditions = [];
      // 处理姓名查询
      if (customerName) {
        customerConditions.push(`c.name LIKE ?`);
        queryParams.push(`%${customerName}%`);
      }
      // 处理手机号查询
      if (customerPhone) {
        customerConditions.push(`c.phone LIKE ?`);
        queryParams.push(`%${customerPhone}%`);
      }
      // 处理性别查询
      if (gender) {
        customerConditions.push(`c.gender = ?`);
        queryParams.push(gender);
      }
      // 处理年龄查询
      if (minAge && maxAge) {
        // 从出生日期计算年龄范围
        const today = new Date();
        const currentYear = today.getFullYear();
        
        // 计算最大和最小出生年份
        const maxBirthYear = currentYear - parseInt(minAge);
        const minBirthYear = currentYear - parseInt(maxAge);
        
        const maxBirthDate = new Date(maxBirthYear, today.getMonth(), today.getDate());
        const minBirthDate = new Date(minBirthYear, today.getMonth(), today.getDate());
        
        const maxBirthDateStr = maxBirthDate.toISOString().slice(0, 10);
        const minBirthDateStr = minBirthDate.toISOString().slice(0, 10);
        
        customerConditions.push(`c.birthday BETWEEN ? AND ?`);
        queryParams.push(minBirthDateStr, maxBirthDateStr);
      }

      // 合并customer表条件
      if (customerConditions.length > 0) {
        whereConditions += ` AND (${customerConditions.join(' AND ')})`;
      }

      if (moduleId) {
        whereConditions += ' AND a.Advice_Module_ID = ?';
        queryParams.push(moduleId);
      }

      if (doctorId) {
        whereConditions += ' AND a.Advice_User_ID = ?';
        queryParams.push(doctorId);
      }

      if (orderType) {
        whereConditions += ' AND o.Order_Type = ?';
        queryParams.push(orderType);
      }

      if (groupName) {
        whereConditions += ' AND o.Check_Group_Name LIKE ?';
        queryParams.push(`%${groupName}%`);
      }

      // 添加医院名称过滤
      if (hospitalName) {
        whereConditions += ' AND hsa.name = ?';
        queryParams.push(hospitalName);
      }

      // 处理含有查询诊断名称的情况，这需要特殊处理
      if (diagnosisName) {
        this.logger.log(`开始构建诊断名称查询条件: ${diagnosisName}`);
        
        // 构建诊断名称查询使用的条件字符串
        let diagWhereConditions = 'DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)';
        const diagParams = [startDate, endDate];
        
        // 复制之前构建的customer表条件
        const diagCustomerConditions = [];
        if (customerName) {
          diagCustomerConditions.push(`c.name LIKE ?`);
          diagParams.push(`%${customerName}%`);
        }
        if (customerPhone) {
          diagCustomerConditions.push(`c.phone LIKE ?`);
          diagParams.push(`%${customerPhone}%`);
        }
        if (gender) {
          diagCustomerConditions.push(`c.gender = ?`);
          diagParams.push(gender);
        }
        if (minAge && maxAge) {
          // 从出生日期计算年龄范围
          const today = new Date();
          const currentYear = today.getFullYear();
          
          // 计算最大和最小出生年份
          const maxBirthYear = currentYear - parseInt(minAge);
          const minBirthYear = currentYear - parseInt(maxAge);
          
          const maxBirthDate = new Date(maxBirthYear, today.getMonth(), today.getDate());
          const minBirthDate = new Date(minBirthYear, today.getMonth(), today.getDate());
          
          const maxBirthDateStr = maxBirthDate.toISOString().slice(0, 10);
          const minBirthDateStr = minBirthDate.toISOString().slice(0, 10);
          
          diagCustomerConditions.push(`c.birthday BETWEEN ? AND ?`);
          diagParams.push(minBirthDateStr, maxBirthDateStr);
        }
        
        // 合并customer表条件
        if (diagCustomerConditions.length > 0) {
          diagWhereConditions += ` AND (${diagCustomerConditions.join(' AND ')})`;
        }
        
        if (moduleId) {
          diagWhereConditions += ' AND a.Advice_Module_ID = ?';
          diagParams.push(moduleId);
        }
        
        if (doctorId) {
          diagWhereConditions += ' AND a.Advice_User_ID = ?';
          diagParams.push(doctorId);
        }
        
        if (orderType) {
          diagWhereConditions += ' AND o.Order_Type = ?';
          diagParams.push(orderType);
        }
        
        if (groupName) {
          diagWhereConditions += ' AND o.Check_Group_Name LIKE ?';
          diagParams.push(`%${groupName}%`);
        }
        
        // 添加医院名称过滤
        if (hospitalName) {
          diagWhereConditions += ' AND hsa.name = ?';
          diagParams.push(hospitalName);
        }
        
        // 执行诊断查询...
        const diagnosisQuery = `
        SELECT DISTINCT tmp.ID, tmp.Order_Time
        FROM (
          -- 方式1: XML接口方式 - order.OrderID = review.OrderID
          SELECT o.ID, o.Order_Time
          FROM Orders o 
          JOIN Customer c ON o.UserID = c.customer_id
          JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
          JOIN Review r ON o.OrderID = r.OrderID
          JOIN Review_Summary rs ON rs.ReviewID = r.reviewId COLLATE utf8mb4_general_ci
          JOIN Summary s ON rs.SummaryID = s.summaryID COLLATE utf8mb4_general_ci
          LEFT JOIN (
            SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
            FROM Advice a1
            WHERE a1.datetime = (
              SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
            )
          ) a ON o.OrderID = a.OrderID
          WHERE ${diagWhereConditions} 
          AND s.diagnosisName LIKE ?
          
          UNION
          
          -- 方式2: Excel导入方式 - Review.ID = Review_Summary.ReviewID
          SELECT o.ID, o.Order_Time
          FROM Orders o 
          JOIN Customer c ON o.UserID = c.customer_id
          JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
          JOIN Review r ON o.OrderID = r.OrderID
          JOIN Review_Summary rs ON rs.ReviewID = CAST(r.ID AS CHAR(50)) COLLATE utf8mb4_general_ci
          JOIN Summary s ON rs.SummaryID = s.summaryID COLLATE utf8mb4_general_ci
          LEFT JOIN (
            SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
            FROM Advice a1
            WHERE a1.datetime = (
              SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
            )
          ) a ON o.OrderID = a.OrderID
          WHERE ${diagWhereConditions} 
          AND s.diagnosisName LIKE ?
          
          UNION
          
          -- 方式3: 直接连接顺序不同 - order.ID = review.OrderID
          SELECT o.ID, o.Order_Time
          FROM Orders o 
          JOIN Customer c ON o.UserID = c.customer_id
          JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
          JOIN Review r ON o.ID = r.OrderID
          JOIN Review_Summary rs ON rs.ReviewID = r.reviewId COLLATE utf8mb4_general_ci
          JOIN Summary s ON rs.SummaryID = s.summaryID COLLATE utf8mb4_general_ci
          LEFT JOIN (
            SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
            FROM Advice a1
            WHERE a1.datetime = (
              SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
            )
          ) a ON o.OrderID = a.OrderID
          WHERE ${diagWhereConditions} 
          AND s.diagnosisName LIKE ?
          
          UNION
          
          -- 方式4: 混合模式 - order.ID = review.OrderID 且 Review.ID = Review_Summary.ReviewID
          SELECT o.ID, o.Order_Time
          FROM Orders o 
          JOIN Customer c ON o.UserID = c.customer_id
          JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
          JOIN Review r ON o.ID = r.OrderID
          JOIN Review_Summary rs ON rs.ReviewID = CAST(r.ID AS CHAR(50)) COLLATE utf8mb4_general_ci
          JOIN Summary s ON rs.SummaryID = s.summaryID COLLATE utf8mb4_general_ci
          LEFT JOIN (
            SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
            FROM Advice a1
            WHERE a1.datetime = (
              SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
            )
          ) a ON o.OrderID = a.OrderID
          WHERE ${diagWhereConditions} 
          AND s.diagnosisName LIKE ?
        ) AS tmp
        ORDER BY tmp.Order_Time DESC
      `;
        
        try {
          // 在diagParams中添加四次诊断名称参数（对应四个UNION查询）
          const queryParams = [
            ...diagParams, `%${diagnosisName}%`,
            ...diagParams, `%${diagnosisName}%`,
            ...diagParams, `%${diagnosisName}%`,
            ...diagParams, `%${diagnosisName}%`,
          ];
          
          // 直接执行查询获取ID列表
          const idsResult = await this.orderRepository.query(diagnosisQuery, queryParams);
          
          if (!idsResult || idsResult.length === 0) {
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
          
          // 对结果进行分页
          const total = idsResult.length;
          const totalPages = Math.ceil(total / limit);
          
          // 取出当前页的ID
          const start = (page - 1) * limit;
          const end = Math.min(start + limit, total);
          const currentPageIds = idsResult.slice(start, end);
          
          if (currentPageIds.length === 0) {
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
          
          // 将ID数组转为逗号分隔的字符串
          const ids = currentPageIds.map(row => row.ID).join(',');
          
          // 获取详细信息
          const detailQuery = `
            WITH LatestAdvice AS (
              SELECT 
                a.OrderID,
                a.Advice_Module_ID,
                a.Advice_User_ID,
                a.Assign_User_ID,
                a.AI_Created,
                a.datetime,
                ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC, a.ID DESC) as rn
              FROM Advice a
              WHERE a.OrderID IN (
                SELECT OrderID FROM Orders WHERE ID IN (${ids})
              )
            ),
            DiagnosisSummary AS (
              SELECT 
                r.OrderID,
                o.OrderID as order_orderid,
                o.ID as order_id,
                GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
              FROM Orders o
              LEFT JOIN Review r ON (o.ID = r.OrderID OR o.OrderID = r.OrderID)
              LEFT JOIN Review_Summary rs ON (
                rs.ReviewID = r.reviewId COLLATE utf8mb4_general_ci 
                OR rs.ReviewID = CAST(r.ID AS CHAR(50)) COLLATE utf8mb4_general_ci
              )
              LEFT JOIN Summary s ON rs.SummaryID = s.summaryID COLLATE utf8mb4_general_ci
              WHERE o.ID IN (${ids})
              GROUP BY r.OrderID, o.OrderID, o.ID
            )
            SELECT 
              o.ID,
              o.OrderID,
              o.UserID,
              o.Order_Code,
              o.Order_Time,
              o.data_source,
              ds_table.name as data_source_name,
              c.name,
              c.phone,
              c.gender,
              c.birthday,
              c.customer_id,
              COALESCE(ds.diagnosisNames, '-') as diagnosisNames,
              la.Advice_Module_ID,
              la.Advice_User_ID, 
              la.AI_Created,
              am.name as AdviceModuleName,
              u1.Name as managerName,
              u2.Name as doctorName,
              o.Order_Type,
              o.Check_Group_ID,
              o.Check_Group_Name
            FROM Orders o
            LEFT JOIN Customer c ON o.UserID = c.customer_id
            LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
            LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.id
            LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
            LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
            LEFT JOIN DiagnosisSummary ds ON o.ID = ds.order_id
            LEFT JOIN data_source ds_table ON o.data_source = ds_table.id
            WHERE o.ID IN (${ids})
            ORDER BY o.Order_Time DESC
          `;
          
          // 执行详细数据查询
          const orders = await this.orderRepository.query(detailQuery);
          
          if (!orders || orders.length === 0) {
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
          
          // 处理数据，确保字段非空
          const processedOrders = orders.map((order) => ({
            ...order,
            diagnosisNames: order.diagnosisNames || '-',
            data_source_name: order.data_source_name || '-',
          }));
          
          return {
            data: processedOrders,
            pagination: {
              total,
              totalPages,
              currentPage: page,
              limit: Number(limit),
            },
          };
        } catch (error) {
          this.logger.error(`诊断名称查询出错: ${error.message}`, error.stack);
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
      }

      // 统计总记录数 - 使用o.ID而不是DISTINCT o.ID，因为ID本身就是唯一的
      const countQuery = `
        SELECT COUNT(o.ID) as total
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
        LEFT JOIN (
          SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
          FROM Advice a1
          WHERE a1.datetime = (
            SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
          )
        ) a ON o.ID = a.OrderID
        WHERE ${whereConditions}
      `;

      const countStartTime = Date.now();
      const [countResult] = await this.orderRepository.query(
        countQuery,
        queryParams,
      );
      this.logger.log(`总数查询耗时: ${Date.now() - countStartTime}ms`);

      const total = countResult?.total || 0;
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

      // 分页获取ID列表 - 修改为直接按ID排序，确保分页的稳定性
      const idsQuery = `
        SELECT o.ID
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
        LEFT JOIN (
          SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
          FROM Advice a1
          WHERE a1.datetime = (
            SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
          )
        ) a ON o.ID = a.OrderID
        WHERE ${whereConditions}
        ORDER BY o.Order_Time DESC, o.ID DESC
        LIMIT ? OFFSET ?
      `;

      const numericLimit = Number(limit);
      const numericOffset = Number((page - 1) * limit);
      const idsParams = [...queryParams, numericLimit, numericOffset];

      const idsStartTime = Date.now();
      const idsResult = await this.orderRepository.query(idsQuery, idsParams);
      this.logger.log(`ID列表查询耗时: ${Date.now() - idsStartTime}ms`);

      if (!idsResult || idsResult.length === 0) {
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

      // 提取ID列表
      const ids = idsResult.map((row) => row.ID);
      this.logger.log(
        `当前页查询到 ${idsResult.length} 条记录，IDs: ${JSON.stringify(ids.slice(0, 5))}...`,
      );

      // 获取具体数据，使用 ID IN (...) 查询
      const query = `
          WITH LatestAdvice AS (
            SELECT 
              a.OrderID,
              a.Advice_Module_ID,
              a.Advice_User_ID,
              a.Assign_User_ID,
              a.AI_Created,
              a.datetime,
              ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
            FROM Advice a
            JOIN Orders o ON a.OrderID = o.ID
            WHERE o.ID IN (${ids.join(',')})
          ),
          DiagnosisSummary AS (
            SELECT 
              o.ID,
              GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
            FROM Orders o
            LEFT JOIN Order_Summary os ON o.ID = os.OrderID
            LEFT JOIN Summary s ON os.SummaryID = s.ID
            WHERE o.ID IN (${ids.join(',')})
            GROUP BY o.ID
          )
          SELECT 
            o.ID,
            o.OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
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
            ) as doctor_debug
          FROM Orders o
          JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          LEFT JOIN DiagnosisSummary ds2 ON o.ID = ds2.ID
          LEFT JOIN LatestAdvice la ON o.ID = la.OrderID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID AND la.Assign_User_ID IS NOT NULL
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID AND la.Advice_User_ID IS NOT NULL
          WHERE o.ID IN (${ids.join(',')})
          ORDER BY o.Order_Time DESC, o.ID DESC
      `;

      const dataStartTime = Date.now();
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
      console.error('Error in getOrdersByDate:', error);
      this.logger.error(`订单查询失败: ${error.message}`);
      throw error;
    }
  }

  async getDatesWithOrders(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'dates_with_orders';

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
      console.error('Error getting dates with orders:', error);
      throw new Error(`Failed to get dates with orders: ${error.message}`);
    }
  }

  async getOrdersByID(orderId: string): Promise<Order[]> {
    try {
      const query = `
          WITH LatestAdvice AS (
            SELECT 
              a.OrderID,
              a.Advice_Module_ID,
              a.Advice_User_ID,
              a.Assign_User_ID,
              ROW_NUMBER() OVER (PARTITION BY a.OrderID ORDER BY a.datetime DESC) as rn
            FROM Advice a
            JOIN Orders o ON a.OrderID = o.ID
            WHERE o.OrderID = ? OR o.ID = ?
          ),
          LatestPhysicalExam AS (
            SELECT 
              per.customer_id,
              per.height,
              per.weight,
              per.bmi,
              per.waist,
              per.hip,
              per.systolic_pressure,
              per.diastolic_pressure,
              ROW_NUMBER() OVER (PARTITION BY per.customer_id ORDER BY per.exam_date DESC) as rn
            FROM Physical_Exam_Record per
            INNER JOIN (
              SELECT Customer_ID FROM Orders WHERE OrderID = ? OR ID = ?
            ) o ON per.customer_id = o.Customer_ID
          ),
          DiagnosisSummary AS (
            SELECT 
              o.ID,
              GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
            FROM Orders o
            LEFT JOIN Order_Summary os ON o.ID = os.OrderID
            LEFT JOIN Summary s ON os.SummaryID = s.ID
            WHERE (o.OrderID = ? OR o.ID = ?)
            GROUP BY o.ID
          )
          SELECT 
            o.ID,
            o.OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.api_id,
            o.hospital_id,
            o.system_id,
            COALESCE(hsa.name, '-') as data_source_name,
            c.name AS customer_name,
            cp.Phone AS customer_phone,
            c.ID AS customer_id,
            c.Customer_Number AS customerNumber,
            c.gender AS customer_gender,
            c.birthday AS customer_birthday,
            r.ReviewID as ReviewID,
            COALESCE(ds_summary.diagnosisNames, '-') as diagnosisNames,
            la.Advice_Module_ID,
            am.name AS AdviceModuleName,
            COALESCE(u1.Name, '-') as managerName,
            COALESCE(u2.Name, '-') as doctorName,
            pe.height AS height,
            pe.weight AS weight,
            pe.bmi AS bmi,
            pe.waist AS waist,
            pe.hip AS hip,
            pe.systolic_pressure AS systolic_pressure,
            pe.diastolic_pressure AS diastolic_pressure
          FROM Orders o
          JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Order_Review or_r ON o.OrderID = or_r.OrderID 
              AND or_r.hospital_id = o.hospital_id 
              AND or_r.system_id = o.system_id 
              AND (or_r.api_id = o.api_id OR (or_r.api_id IS NULL AND o.api_id IS NULL))
          LEFT JOIN Review r ON or_r.ReviewID = r.reviewId
          LEFT JOIN LatestAdvice la ON o.ID = la.OrderID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID AND la.Assign_User_ID IS NOT NULL
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID AND la.Advice_User_ID IS NOT NULL
          LEFT JOIN LatestPhysicalExam pe ON c.ID = pe.customer_id AND pe.rn = 1
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          LEFT JOIN DiagnosisSummary ds_summary ON o.ID = ds_summary.ID
          WHERE o.OrderID = ? OR o.ID = ?
      `;

      const result = await this.orderRepository.query(query, [
        orderId,
        orderId,
        orderId,
        orderId,
        orderId,
        orderId,
        orderId,
        orderId,
      ]);
      return result;
    } catch (error) {
      console.error('Error in getOrdersByID:', error);
      throw error;
    }
  }

  async getDiagnosisNames(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'diagnosis_names';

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
      console.error('Error getting diagnosis names:', error);
      throw new Error(`Failed to get diagnosis names: ${error.message}`);
    }
  }

  async getOrderTypes(): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT Order_Type 
        FROM Orders 
        WHERE Order_Type IS NOT NULL AND Order_Type != ''
        ORDER BY Order_Type
      `;
      const results = await this.connection.query(query);
      return results.map((row) => row.Order_Type);
    } catch (error) {
      this.logger.error(`获取订单类型失败: ${error.message}`);
      throw new Error(`获取订单类型失败: ${error.message}`);
    }
  }

  /**
   * 获取所有不同的医院名称
   * @returns 医院名称数组
   */
  async getHospitals(): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT hsa.name 
        FROM Orders o
        JOIN Hospital_System_Api hsa ON o.api_id = hsa.id
        WHERE hsa.name IS NOT NULL AND hsa.name != ''
        ORDER BY hsa.name
      `;
      const results = await this.connection.query(query);
      return results.map((row) => row.name);
    } catch (error) {
      this.logger.error(`获取医院列表失败: ${error.message}`);
      throw new Error(`获取医院列表失败: ${error.message}`);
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
            WHERE OrderID IN (?)
          `;
          
          const idsResult = await transactionalEntityManager.query(getIdsQuery, [orderIds]);
          
          if (!idsResult || idsResult.length === 0) {
            throw new Error(`找不到指定的订单: ${orderIds.join(', ')}`);
          }
          
          const numericIds = idsResult.map(row => row.ID);
          
          this.logger.log(`找到的订单数字ID: ${numericIds.join(', ')}`);
          
          // 1. 删除 Advice_Edit_Log 表中的相关记录
          const deleteLogsQuery = `
          DELETE ael FROM Advice_Edit_Log ael
          INNER JOIN Advice a ON ael.Advice_ID = a.ID
          WHERE a.OrderID IN (?)
        `;

          await transactionalEntityManager.query(deleteLogsQuery, [numericIds]);

          // 2. 删除 Advice 表中的相关记录
          const deleteAdviceQuery = `
          DELETE FROM Advice
          WHERE OrderID IN (?)
        `;

          await transactionalEntityManager.query(deleteAdviceQuery, [numericIds]);
        },
      );

      this.logger.log(
        `成功取消订单的分配: ${orderIds.join(', ')}`,
      );
    } catch (error) {
      this.logger.error(`取消订单分配失败: ${error.message}`, error.stack);
      throw new Error(`Failed to cancel assignments: ${error.message}`);
    }
  }

  // 执行任意SQL查询的通用方法
  async executeQuery(query: string, params: any[] = []): Promise<any[]> {
    try {
      return await this.connection.query(query, params);
    } catch (error) {
      this.logger.error(`执行查询失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  // 通过OrderID直接获取所有相关的诊断摘要信息
  async getDiagnosisByOrderId(orderId: string) {
    try {
      // 首先获取订单的hospital_id、system_id和api_id
      const orderQuery = `
        SELECT OrderID, hospital_id, system_id, api_id
        FROM Orders
        WHERE OrderID = ? OR ID = ?
      `;
      
      const orderInfo = await this.connection.query(orderQuery, [orderId, orderId]);
      
      if (!orderInfo || orderInfo.length === 0) {
        return {
          success: false,
          message: `未找到ID为 ${orderId} 的订单`
        };
      }
      
      const order = orderInfo[0];
      
      // 使用新建立的Order_Summary关系表直接查询，加入hospital_id、system_id和api_id条件
      const diagnosisQuery = `
        SELECT s.diagnosisCode, s.diagnosisName, s.summaryAdvise, s.consultAdvise
        FROM Summary s
        JOIN Order_Summary os ON s.summaryID = os.SummaryID
        WHERE os.OrderID = ?
          AND os.hospital_id = ?
          AND os.system_id = ?
          AND (os.api_id = ? OR (os.api_id IS NULL AND ? IS NULL))
        ORDER BY s.diagnosisName
      `;
      
      const diagnosisResults = await this.connection.query(diagnosisQuery, [
        order.OrderID, 
        order.hospital_id, 
        order.system_id, 
        order.api_id,
        order.api_id
      ]);

      return {
        success: true,
        data: diagnosisResults
      };
    } catch (error) {
      this.logger.error(`通过OrderID获取诊断摘要失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: `获取诊断摘要失败: ${error.message}`
      };
    }
  }

  async getOrderByUUID(uuid: string): Promise<any> {
    try {
      const query = `
        SELECT *
        FROM Orders
        WHERE OrderID = ?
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
}