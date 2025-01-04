import { EntityRepository, Repository } from 'typeorm';
import { Order } from './order.entity';

@EntityRepository(Order)
export class OrderRepository extends Repository<Order> {
  // 可以在这里添加自定义查询方法
  // 例如：
  // async findByCustomer(customerId: number): Promise<Order[]> {
  //   return this.find({ where: { customerId } });
  // }
}
