import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';
import { OrderReviewEntity } from './order-review.entity';
import { OrderSummaryEntity } from './order-summary.entity';

@Entity('Orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID', unique: true })
  orderId: string;

  @Column({ name: 'Customer_ID' })
  customerId: number;

  @Column({ name: 'Order_Code' })
  orderCode: string;

  @Column({ name: 'Order_Time', type: 'datetime' })
  orderTime: Date;

  @Column({ name: 'Order_Type', nullable: true })
  orderType: string;
  
  @Column({ name: 'Check_Group_ID', nullable: true })
  checkGroupId: string;
  
  @Column({ name: 'Check_Group_Name', nullable: true })
  checkGroupName: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;

  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;

  @OneToMany(() => OrderReviewEntity, orderReview => orderReview.order)
  orderReviews: OrderReviewEntity[];

  @OneToMany(() => OrderSummaryEntity, orderSummary => orderSummary.order)
  orderSummaries: OrderSummaryEntity[];
} 
