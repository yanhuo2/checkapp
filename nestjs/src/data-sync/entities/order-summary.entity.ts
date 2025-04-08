import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { SummaryEntity } from './summary.entity';

@Entity('Order_Summary')
export class OrderSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  OrderID: string;

  @Column()
  SummaryID: string;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID', referencedColumnName: 'summaryID' })
  summary: SummaryEntity;
} 