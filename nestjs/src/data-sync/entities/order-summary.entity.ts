import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { SummaryEntity } from './summary.entity';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Order_Summary')
export class OrderSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  orderId: string;

  @Column({ name: 'SummaryID' })
  summaryId: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'orderId' })
  order: OrderEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID', referencedColumnName: 'summaryId' })
  summary: SummaryEntity;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 