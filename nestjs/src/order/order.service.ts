import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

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

  async getOrdersByDate(startDate: string, endDate: string): Promise<Order[]> {
    try {
      const query = `
        SELECT 
          o.*,
          c.name,
          c.phone,
          c.gender,
          c.customer_id,
          GROUP_CONCAT(DISTINCT s.diagnosisName) as diagnosisNames,
          a.Advice_Module_ID,
          am.name as AdviceModuleName,
          u1.Name as managerName,
          u2.Name as doctorName
        FROM Orders o
        LEFT JOIN Customer c ON o.UserID = c.customer_id
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        LEFT JOIN Advice a ON o.OrderID = a.orderID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
        LEFT JOIN User u1 ON a.Assign_User_ID = u1.ID
        LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
        WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)
        GROUP BY o.OrderID
        ORDER BY o.Order_Time DESC
      `;
      
      return this.orderRepository.query(query, [startDate, endDate]);
    } catch (error) {
      this.logger.error(`Error getting orders by date range: ${error.message}`, error.stack);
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
            am.name AS AdviceModuleName,
            u1.Name as managerName,
            u2.Name as doctorName
          FROM Orders o
          JOIN Customer c ON o.UserID = c.customer_id
          LEFT JOIN Review r ON o.OrderID = r.OrderID
          LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
          LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
          LEFT JOIN Advice a ON o.OrderID = a.OrderID
          LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
          LEFT JOIN User u1 ON a.Assign_User_ID = u1.ID
          LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
          WHERE o.orderId = ?
      `;
      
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
