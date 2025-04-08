import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { ReviewEntity } from './review.entity';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Order_Review')
export class OrderReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  OrderID: string;

  @Column()
  ReviewID: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;

  @ManyToOne(() => ReviewEntity)
  @JoinColumn({ name: 'ReviewID', referencedColumnName: 'reviewId' })
  review: ReviewEntity;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 