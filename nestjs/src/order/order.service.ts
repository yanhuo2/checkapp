import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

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

  async getOrdersByDate(startDate: string, endDate: string, moduleId?: string, doctorId?: string, customerName?: string, customerPhone?: string): Promise<Order[]> {
    try {
      const params = [startDate, endDate];
      let additionalWhere = '';
      
      if (moduleId) {
        additionalWhere += ' AND la.Advice_Module_ID = ?';
        params.push(moduleId);
      }
      
      if (doctorId) {
        additionalWhere += ' AND la.Advice_User_ID = ?';
        params.push(doctorId);
      }

      if (customerName) {
        additionalWhere += ' AND c.name LIKE ?';
        params.push(`%${customerName}%`);
      }

      if (customerPhone) {
        additionalWhere += ' AND c.phone LIKE ?';
        params.push(`%${customerPhone}%`);
      }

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
          WHERE a.datetime >= DATE_SUB(?, INTERVAL 1 MONTH)  -- 添加时间范围过滤
        ),
        DiagnosisSummary AS (
          SELECT 
            r.OrderID,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
          FROM Review r
          LEFT JOIN Review_Summary rs ON r.ID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          WHERE r.OrderID IN (
            SELECT ID 
            FROM Orders 
            WHERE Order_Time >= DATE_SUB(?, INTERVAL 1 MONTH)
          )
          AND s.diagnosisName IS NOT NULL 
          AND s.diagnosisName != ''
          GROUP BY r.OrderID
        )
        SELECT DISTINCT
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
        LEFT JOIN DiagnosisSummary ds ON o.ID = ds.OrderID
        LEFT JOIN data_source ds_table ON o.data_source = ds_table.id
        WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)
        ${additionalWhere}
        ORDER BY o.Order_Time DESC
      `;
      
      // 添加时间范围参数到params数组的开头
      params.unshift(endDate, endDate);
      
      const orders = await this.orderRepository.query(query, params);
      return orders;
    } catch (error) {
      console.error('Error in getOrdersByDate:', error);
      throw new Error('Failed to get orders by date range');
    }
  }

  async getDatesWithOrders(): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT Order_Time 
        FROM Orders 
        WHERE Order_Time IS NOT NULL 
        ORDER BY Order_Time DESC
        LIMIT 90
      `;
      
      const result = await this.orderRepository.query(query);
      return result.map(row => row.Order_Time);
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
            WHERE a.OrderID = ?
          ),
          LatestPhysicalExam AS (
            SELECT 
              per.customer_id,
              per.height,
              per.weight,
              per.bmi,
              ROW_NUMBER() OVER (PARTITION BY per.customer_id ORDER BY per.exam_date DESC) as rn
            FROM Physical_Exam_Record per
          )
          SELECT 
            o.ID,
            o.OrderID,
            o.UserID,
            o.Order_Code,
            o.Order_Time,
            o.data_source,
            ds.name as data_source_name,
            c.name AS customer_name,
            c.phone AS customer_phone,
            c.customer_id AS customer_id,
            c.gender AS customer_gender,
            c.birthday AS customer_birthday,
            r.ReviewID as ReviewID,
            CASE 
              WHEN GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') IS NULL OR GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') = '' 
              THEN '-' 
              ELSE GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ' ||| ') 
            END AS diagnosisNames,
            la.Advice_Module_ID,
            am.name AS AdviceModuleName,
            u1.Name as managerName,
            u2.Name as doctorName,
            pe.height AS height,
            pe.weight AS weight,
            pe.bmi AS bmi
          FROM Orders o
          JOIN Customer c ON o.UserID = c.customer_id
          LEFT JOIN Review r ON o.ID = r.OrderID
          LEFT JOIN Review_Summary rs ON r.ID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          LEFT JOIN LatestAdvice la ON o.OrderID = la.OrderID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.id
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID
          LEFT JOIN LatestPhysicalExam pe ON c.customer_id = pe.customer_id AND pe.rn = 1
          LEFT JOIN data_source ds ON o.data_source = ds.id
          WHERE o.OrderID = ?
          GROUP BY 
            o.ID, o.OrderID, o.Order_Time, o.Order_Code,
            c.name, c.phone, c.customer_id, c.gender, c.birthday,
            r.ReviewID, la.Advice_Module_ID, am.name,
            u1.Name, u2.Name, pe.height, pe.weight, pe.bmi, ds.name
      `;

      const result = await this.orderRepository.query(query, [orderId, orderId]);
      return result;
    } catch (error) {
      console.error('Error in getOrdersByID:', error);
      throw error;
    }
  }

  async getDiagnosisNames(): Promise<string[]> {
    try {
      const query = `
        SELECT DISTINCT diagnosisName
        FROM Summary
        WHERE diagnosisName IS NOT NULL
        ORDER BY diagnosisName
      `;
      
      const result = await this.orderRepository.query(query);
      return result.map(row => row.diagnosisName);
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
        WHERE Order_Type IS NOT NULL 
        ORDER BY Order_Type
      `;
      
      const result = await this.orderRepository.query(query);
      return result.map(row => row.Order_Type);
    } catch (error) {
      console.error('Error getting order types:', error);
      throw new Error(`Failed to get order types: ${error.message}`);
    }
  }

  async cancelAssignment(orderIds: string[]): Promise<void> {
    try {
      // 开始事务
      await this.orderRepository.manager.transaction(async transactionalEntityManager => {
        // 1. 删除 Advice_Edit_Log 表中的相关记录
        const deleteLogsQuery = `
          DELETE ael FROM Advice_Edit_Log ael
          INNER JOIN Advice a ON ael.Advice_ID = a.ID
          WHERE a.OrderID IN (?)
        `;
        
        await transactionalEntityManager.query(deleteLogsQuery, [orderIds]);

        // 2. 删除 Advice 表中的相关记录
        const deleteAdviceQuery = `
          DELETE FROM Advice
          WHERE OrderID IN (?)
        `;
        
        await transactionalEntityManager.query(deleteAdviceQuery, [orderIds]);
      });

      console.log(`Successfully canceled assignments for orders: ${orderIds.join(', ')}`);
    } catch (error) {
      console.error('Error in cancelAssignment:', error);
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

}
