<<<<<<< HEAD
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
=======
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Order } from '../../order/entities/order.entity';
>>>>>>> origin/master
import { ReviewSummary } from '../../review-summary/entities/review-summary.entity';

@Entity('Review')
export class Review {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true, name: 'reviewId' })
  reviewId: string;

  @Column({ name: 'ReportURL', type: 'text' })
  reportUrl: string;

<<<<<<< HEAD
  @OneToMany(() => ReviewSummary, reviewSummary => reviewSummary.review)
=======
  @ManyToOne(() => Order, (order) => order.reviews)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'orderId' })
  order: Order;

  @OneToMany(() => ReviewSummary, (reviewSummary) => reviewSummary.review)
>>>>>>> origin/master
  reviewSummaries: ReviewSummary[];
}
