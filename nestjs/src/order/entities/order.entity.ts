import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Review } from '../../review/entities/review.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity('Orders')
export class Order {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'OrderID', unique: true })
  orderId: string;

  @Column({ name: 'UserID' })
  userId: string;

  @Column({ name: 'Order_Code' })
  orderCode: string;

  @Column({ name: 'Order_Time', type: 'date' })
  orderTime: Date;

  @ManyToOne(() => Customer, customer => customer.orders)
  @JoinColumn({ name: 'UserID', referencedColumnName: 'customer_id' })
  customer: Customer;

  @OneToMany(() => Review, review => review.order)
  reviews: Review[];
}
