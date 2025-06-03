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

      // 基本查询条件 - 修复：确保DATE函数能正确处理日期
      let whereConditions = 'DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)';
      const params = [startDate, endDate];

      // 修复：确保moduleId的筛选条件与时间范围同时满足
      if (moduleId) {
        // 只选择最新版本的建议记录
        whereConditions += ' AND EXISTS (SELECT 1 FROM Advice a1 WHERE a1.OrderID = o.ID AND a1.Advice_Module_ID = ? AND a1.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID))';
        params.push(moduleId);
      }

      if (doctorId) {
        whereConditions += ' AND a.Advice_User_ID = ?';
        params.push(doctorId);
      }

      if (customerName) {
        whereConditions += ' AND c.name LIKE ?';
        params.push(`%${customerName}%`);
      }

      if (customerPhone) {
        whereConditions += ' AND cp.Phone LIKE ?';
        params.push(`%${customerPhone}%`);
      }

      if (orderType) {
        whereConditions += ' AND o.Order_Type = ?';
        params.push(orderType);
      }

      if (groupName) {
        whereConditions += ' AND o.Check_Group_Name LIKE ?';
        params.push(`%${groupName}%`);
      }

      // 如果有诊断名称查询，使用关联查询
      if (diagnosisName) {
        whereConditions += " AND EXISTS (SELECT 1 FROM Order_Summary os JOIN Summary s ON os.SummaryID = s.ID WHERE os.OrderID = o.ID AND s.diagnosisName LIKE ?)";
        params.push(`%${diagnosisName}%`);
      }

      // 添加性别筛选条件
      if (gender) {
        whereConditions += ' AND c.gender = ?';
        params.push(gender);
      }
      
      // 添加年龄范围筛选条件
      if (minAge && maxAge) {
        // 使用MySQL的TIMESTAMPDIFF函数计算精确的年龄
        whereConditions += ' AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= ? AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= ?';
        params.push(minAge, maxAge);
        
        // 添加调试日志
        this.logger.log(`年龄筛选条件: 最小${minAge}岁, 最大${maxAge}岁`);
      }
      
      // 添加医院筛选条件
      if (hospitalName) {
        whereConditions += ' AND hsa.name = ?';
        params.push(hospitalName);
      }

      // 统计总记录数 - 修复：使用DISTINCT o.ID，避免重复计数
      const countQuery = `
        SELECT COUNT(DISTINCT o.ID) as total
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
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
        params,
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

      // 分页获取ID列表 - 使用DISTINCT避免重复ID，确保分页的稳定性
      const idsQuery = `
        SELECT DISTINCT o.ID, o.Order_Time
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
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
      const idsParams = [...params, numericLimit, numericOffset];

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

      // 提取ID列表 - 只取ID字段用于后续查询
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
      // 首先判断参数是数字ID还是UUID
      const isNumeric = /^\d+$/.test(orderId);
      
      // 构建更高效的查询
      const query = `
          SELECT 
            o.ID,
            o.OrderID,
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
            r.ReviewID as ReviewID,
            -- 诊断名称直接从关联表查询，避免子查询
            (SELECT GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') 
             FROM Order_Summary os 
             JOIN Summary s ON os.SummaryID = s.ID 
             WHERE os.OrderID = o.ID) as diagnosisNames,
            -- 最新的建议模块ID和相关信息
            (SELECT a.Advice_Module_ID 
             FROM Advice a 
             WHERE a.OrderID = o.ID 
             ORDER BY a.datetime DESC LIMIT 1) as Advice_Module_ID,
            (SELECT am.name 
             FROM Advice a 
             JOIN Advice_Module am ON a.Advice_Module_ID = am.ID 
             WHERE a.OrderID = o.ID 
             ORDER BY a.datetime DESC LIMIT 1) as AdviceModuleName,
            -- 管理者和医生信息
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Assign_User_ID = u.ID 
             WHERE a.OrderID = o.ID 
             ORDER BY a.datetime DESC LIMIT 1) as managerName,
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Advice_User_ID = u.ID 
             WHERE a.OrderID = o.ID 
             ORDER BY a.datetime DESC LIMIT 1) as doctorName,
            -- 最新的体检记录
            (SELECT per.height 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as height,
            (SELECT per.weight 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as weight,
            (SELECT per.bmi 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as bmi,
            (SELECT per.waist 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as waist,
            (SELECT per.hip 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as hip,
            (SELECT per.systolic_pressure 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as systolic_pressure,
            (SELECT per.diastolic_pressure 
             FROM Physical_Exam_Record per 
             WHERE per.customer_id = c.ID 
             ORDER BY per.exam_date DESC LIMIT 1) as diastolic_pressure
          FROM Orders o
          JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Order_Review or_r ON o.OrderID = or_r.OrderID 
              AND or_r.hospital_id = o.hospital_id 
              AND or_r.system_id = o.system_id 
              AND (or_r.api_id = o.api_id OR (or_r.api_id IS NULL AND o.api_id IS NULL))
          LEFT JOIN Review r ON or_r.ReviewID = r.reviewId
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          WHERE ${isNumeric ? 'o.ID = ?' : 'o.OrderID = ?'}
          LIMIT 1
      `;

      const result = await this.orderRepository.query(query, [orderId]);
      
      if (result && result.length > 0) {
        // 处理空值，确保字段有默认值
        const order = result[0];
        order.diagnosisNames = order.diagnosisNames || '-';
        order.data_source_name = order.data_source_name || '-';
        order.managerName = order.managerName || '-';
        order.doctorName = order.doctorName || '-';
        order.email = order.email || '-';
        order.address = order.address || '-';
        order.marital_status = order.marital_status !== null ? order.marital_status : '-';
        
        // 将单条记录包装成数组返回以兼容现有接口
        return [order] as Order[];
      }
      
      return [] as Order[];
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
      // 使用缓存键
      const cacheKey = 'order_types';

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
      console.error('Error getting order types:', error);
      throw new Error(`Failed to get order types: ${error.message}`);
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

  async getHospitals(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'hospitals';

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      // 根据需求，返回指定的医院列表（修正名称）
      const hospitals = [
        "黄冈市中心医院（袋鼠）", 
        "黄冈市中心医院（体软）", 
        "黄冈市中医院（体软）", 
        "余干县人民医院（体软）"
      ];

      // 存入缓存
      this.cache.set(cacheKey, { data: hospitals, timestamp: Date.now() });

      this.logger.log(`获取到 ${hospitals.length} 家医院`);
      return hospitals;
    } catch (error) {
      console.error('Error getting hospitals:', error);
      throw new Error(`Failed to get hospitals: ${error.message}`);
    }
  }

  // 通过客户ID获取订单信息
  async findByCustomerId(customerId: string): Promise<any[]> {
    return this.orderRepository
      .createQueryBuilder('order')
      .where('order.Customer_ID = :customerId', { customerId: parseInt(customerId) })
      .orderBy('order.Order_Time', 'DESC')
      .getMany();
  }
}