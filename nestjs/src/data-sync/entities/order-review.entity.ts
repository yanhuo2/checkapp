import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { ReviewEntity } from './review.entity';

@Entity('Order_Review')
export class OrderReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  OrderID: string;

  @Column()
  ReviewID: string;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;

  @ManyToOne(() => ReviewEntity)
  @JoinColumn({ name: 'ReviewID', referencedColumnName: 'reviewId' })
  review: ReviewEntity;
} 