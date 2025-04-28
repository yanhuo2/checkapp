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
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      const startTime = Date.now();
      this.logger.log(`开始查询订单，诊断名称: ${diagnosisName}`);

      // 基本查询条件
      let whereConditions = 'DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)';
      const params = [startDate, endDate];

      if (moduleId) {
        whereConditions += ' AND a.Advice_Module_ID = ?';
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

      // 如果有诊断名称查询，使用简单的方式来过滤
      if (diagnosisName) {
        whereConditions += " AND EXISTS (SELECT 1 FROM Order_Summary os JOIN Summary s ON os.SummaryID = s.summaryID WHERE os.OrderID = o.OrderID AND s.diagnosisName LIKE ?)";
        params.push(`%${diagnosisName}%`);
      }

      // 执行查询计划分析，检查索引使用情况
      if (diagnosisName) {
        const explainQuery = `EXPLAIN 
          SELECT o.ID FROM Orders o 
          LEFT JOIN Review r ON (o.ID = r.OrderID OR o.OrderID = r.OrderID)
          LEFT JOIN Review_Summary rs ON rs.ReviewID = r.ID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          WHERE DATE(o.Order_Time) BETWEEN DATE('${startDate}') AND DATE('${endDate}')
          AND s.diagnosisName LIKE '%${diagnosisName}%' 
          LIMIT 10
        `;

        try {
          const explainResult = await this.orderRepository.query(explainQuery);
          this.logger.log(
            '诊断名称查询执行计划:',
            JSON.stringify(explainResult),
          );
        } catch (err) {
          this.logger.warn('获取执行计划失败:', err.message);
        }
      }

      // 修改查询策略：先获取总数，使用带索引的查询
      const countQuery = `
        SELECT COUNT(DISTINCT o.ID) as total
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN (
          SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
          FROM Advice a1
          WHERE a1.datetime = (
            SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
          )
        ) a ON o.OrderID = a.OrderID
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

      // 分页获取ID列表
      const idsQuery = `
        SELECT DISTINCT o.ID, o.Order_Time
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN (
          SELECT OrderID, Advice_Module_ID, Advice_User_ID, Assign_User_ID, AI_Created, datetime
          FROM Advice a1
          WHERE a1.datetime = (
            SELECT MAX(datetime) FROM Advice a2 WHERE a2.OrderID = a1.OrderID
          )
        ) a ON o.OrderID = a.OrderID
        WHERE ${whereConditions}
        ORDER BY o.Order_Time DESC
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

      // 提取ID列表
      const ids = idsResult.map((row) => row.ID).join(',');
      this.logger.log(
        `当前页查询到 ${idsResult.length} 条记录，ID: ${ids.substring(0, 100)}${ids.length > 100 ? '...' : ''}`,
      );

      // 获取具体数据，整合数据来源相关字段
      const query = `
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
          WHERE a.OrderID IN (${ids})
        ),
        DiagnosisSummary AS (
          SELECT 
            o.ID,
            o.OrderID,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
          FROM Orders o
          LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID 
              AND os.hospital_id = o.hospital_id 
              AND os.system_id = o.system_id 
              AND (os.api_id = o.api_id OR (os.api_id IS NULL AND o.api_id IS NULL))
          LEFT JOIN Summary s ON os.SummaryID = s.summaryID
          WHERE o.ID IN (${ids})
          AND s.diagnosisName IS NOT NULL 
          AND s.diagnosisName != ''
          GROUP BY o.ID, o.OrderID
        )
        SELECT 
          o.ID,
          o.OrderID,
          o.Customer_ID,
          o.Order_Code,
          o.Order_Time,
          o.api_id,
          COALESCE(hsa.name, '-') as data_source_name,
          c.name,
          cp.Phone as phone,
          c.gender,
          c.birthday,
          c.ID AS customer_id,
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
        JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Order_Review or_r ON o.OrderID = or_r.OrderID
            AND or_r.hospital_id = o.hospital_id 
            AND or_r.system_id = o.system_id 
            AND (or_r.api_id = o.api_id OR (or_r.api_id IS NULL AND o.api_id IS NULL))
        LEFT JOIN Review r ON or_r.ReviewID = r.reviewId
        LEFT JOIN LatestAdvice la ON o.ID = la.OrderID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
        LEFT JOIN DiagnosisSummary ds ON o.ID = ds.ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
        WHERE o.ID IN (${ids})
        ORDER BY o.Order_Time DESC
      `;

      const detailStartTime = Date.now();
      this.logger.log('执行详细数据查询，SQL:', query);
      this.logger.log('查询参数:', { ids });
      
      const orders = await this.orderRepository.query(query);
      this.logger.log(`详细数据查询耗时: ${Date.now() - detailStartTime}ms`);
      this.logger.log(`查询结果数量: ${orders?.length || 0}`);

      if (!orders || orders.length === 0) {
        this.logger.warn('详细数据查询未返回结果');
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

      this.logger.log(
        `查询完成，总耗时: ${Date.now() - startTime}ms，返回 ${processedOrders.length} 条记录`,
      );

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
      console.error('Error in getOrdersByDate:', error);
      throw new Error(`Failed to get orders by date range: ${error.message}`);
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
              o.OrderID,
              GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
            FROM Orders o
            LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID 
                AND os.hospital_id = o.hospital_id 
                AND os.system_id = o.system_id 
                AND (os.api_id = o.api_id OR (os.api_id IS NULL AND o.api_id IS NULL))
            LEFT JOIN Summary s ON os.SummaryID = s.summaryID
            WHERE (o.OrderID = ? OR o.ID = ?)
            AND s.diagnosisName IS NOT NULL 
            AND s.diagnosisName != ''
            GROUP BY o.OrderID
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
            u1.Name as managerName,
            u2.Name as doctorName,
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
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN LatestPhysicalExam pe ON c.ID = pe.customer_id AND pe.rn = 1
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          LEFT JOIN DiagnosisSummary ds_summary ON o.OrderID = ds_summary.OrderID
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
}