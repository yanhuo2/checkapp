import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { SummaryEntity } from './summary.entity';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Order_Summary')
export class OrderSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  OrderID: string;

  @Column()
  SummaryID: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID', referencedColumnName: 'summaryID' })
  summary: SummaryEntity;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 