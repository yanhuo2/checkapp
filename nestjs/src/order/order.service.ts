import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async create(order: Partial<Order>): Promise<Order> {
    const newOrder = this.orderRepository.create(order);
    return this.orderRepository.save(newOrder);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find();
  }

  async findOne(id: number): Promise<Order | null> {
    return this.orderRepository.findOneBy({ id });
  }

  async update(id: number, order: Partial<Order>): Promise<Order> {
    await this.orderRepository.update(id, order);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.orderRepository.delete(id);
  }

  async getOrdersByDate(date: string): Promise<Order[]> {
    try {
      console.log('Service: Getting orders for date:', date);
      
      // 使用原始 SQL 查询
      const query = `
        SELECT 
          o.*,
          c.name,
          c.phone,
          c.gender,
          r.reviewId,
          r.ReportURL,
          GROUP_CONCAT(DISTINCT s.diagnosisCode) as diagnosisNames,
          GROUP_CONCAT(DISTINCT am.Name) as AdviceModuleName,
          a.Advice_Module_ID
        FROM Orders o
        LEFT JOIN Customer c ON o.UserID = c.customer_id
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.reviewId = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        WHERE DATE(o.Order_Time) = DATE(?)
        GROUP BY o.OrderID
      `;
      
      // 执行查询
      const orders = await this.orderRepository.query(query, [date]);
      
      return orders;
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get orders: ${error.message}`);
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
      
      // 使用原始 SQL 查询
      const query = `
          SELECT 
            o.ID,
            o.Order_Time,
            o.Order_Code,
            c.name AS customer_name,
            c.phone AS customer_phone,
            c.customer_id AS customer_id,
            c.gender AS customer_gender,
            r.ReviewID as ReviewID,
            GROUP_CONCAT(s.diagnosisName, ' ||| ') AS diagnosisNames,
            a.Advice_Module_ID,
            am.name AS AdviceModuleName
          FROM Orders o
          JOIN Customer c ON o.UserID = c.customer_id
          LEFT JOIN Review r ON o.OrderID = r.OrderID
          LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          LEFT JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
          WHERE o.orderId = ?
      `;
      
      // 执行查询
      const orders = await this.orderRepository.query(query, [orderId]);
      
      return orders;
    } catch (error) {
      console.error('Service: Error details:', {
        message: error.message,
        stack: error.stack,
        query: error.query,
        parameters: error.parameters
      });
      throw new Error(`Failed to get orders: ${error.message}`);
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

}
