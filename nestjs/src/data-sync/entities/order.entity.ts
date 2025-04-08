import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';
import { OrderReviewEntity } from './order-review.entity';
import { OrderSummaryEntity } from './order-summary.entity';
import { ReviewEntity } from './review.entity';

@Entity('Orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true })
  OrderID: string;

  @Column()
  UserID: string;

  @Column()
  Order_Code: string;

  @Column({ type: 'datetime' })
  Order_Time: Date;

  @Column({ name: 'data_source', type: 'int', nullable: true })
  dataSourceId: number;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'data_source' })
  dataSource: DataSourceEntity;

  @OneToMany(() => OrderReviewEntity, orderReview => orderReview.order)
  orderReviews: OrderReviewEntity[];

  @OneToMany(() => OrderSummaryEntity, orderSummary => orderSummary.order)
  orderSummaries: OrderSummaryEntity[];

  @OneToMany(() => ReviewEntity, review => review.order)
  reviews: ReviewEntity[];
} 