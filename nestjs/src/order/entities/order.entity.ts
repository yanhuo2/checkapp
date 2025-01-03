import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Review } from '../../review/entities/review.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  orderId: string;

  @Column()
  userId: string;

  @Column()
  orderCode: string;

  @Column()
  orderTime: Date;

  @OneToMany(() => Review, review => review.order)
  reviews: Review[];
}
