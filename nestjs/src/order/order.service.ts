import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async getOrderById(orderId: string): Promise<any> {
    return this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.reviews', 'review')
      .leftJoinAndSelect('review.summaries', 'summary')
      .leftJoinAndSelect('order.advices', 'advice')
      .leftJoinAndSelect('advice.adviceModule', 'adviceModule')
      .select([
        'order.id',
        'order.orderTime',
        'order.orderCode',
        'customer.name',
        'customer.phone',
        'customer.customerId',
        'customer.gender',
        'review.id',
        'summary.diagnosisName',
        'advice.adviceModuleId',
        'adviceModule.name',
      ])
      .where('order.orderId = :orderId', { orderId })
      .getOne();
  }

  async getOrdersByDate(date: string): Promise<any[]> {
    return this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.reviews', 'review')
      .leftJoinAndSelect('review.summaries', 'summary')
      .leftJoinAndSelect('order.advices', 'advice')
      .leftJoinAndSelect('advice.adviceModule', 'adviceModule')
      .select([
        'order.orderId',
        'customer.name',
        'customer.phone',
        'customer.gender',
        'order.orderTime',
        'review.id',
        'summary.diagnosisName',
        'advice.adviceModuleId',
        'adviceModule.name',
      ])
      .where('order.orderTime BETWEEN :startDate AND :endDate', {
        startDate: date,
        endDate: date,
      })
      .groupBy('order.id')
      .addGroupBy('customer.name')
      .addGroupBy('customer.phone')
      .addGroupBy('customer.gender')
      .addGroupBy('order.orderTime')
      .addGroupBy('advice.adviceModuleId')
      .addGroupBy('adviceModule.name')
      .getMany();
  }
}
