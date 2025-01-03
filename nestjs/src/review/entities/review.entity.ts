import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from '../../order/entities/order.entity';
import { User } from '../../user/entities/user.entity';

@Entity()
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderId: string;

  @Column({ unique: true })
  reviewId: string;

  @Column()
  reportURL: string;

  @ManyToOne(() => Order, order => order.reviews)
  order: Order;

  @ManyToOne(() => User, user => user.reviews)
  user: User;
}
