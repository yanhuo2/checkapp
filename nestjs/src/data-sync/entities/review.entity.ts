import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Review')
export class ReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  OrderID: string;

  @Column({ name: 'reviewId', unique: true })
  reviewId: string;

  @Column({ nullable: true })
  ReportURL: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 