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

  @Column({ name: 'Order_Type', nullable: true })
  Order_Type: string;
  
  @Column({ name: 'Check_Group_ID', nullable: true })
  Check_Group_ID: string;
  
  @Column({ name: 'Check_Group_Name', nullable: true })
  Check_Group_Name: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;

  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;

  @OneToMany(() => OrderReviewEntity, orderReview => orderReview.order)
  orderReviews: OrderReviewEntity[];

  @OneToMany(() => OrderSummaryEntity, orderSummary => orderSummary.order)
  orderSummaries: OrderSummaryEntity[];

  @OneToMany(() => ReviewEntity, review => review.order)
  reviews: ReviewEntity[];
} 