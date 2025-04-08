import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OrderEntity } from './order.entity';

@Entity('Review')
export class ReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ type: 'varchar', length: 50 })
  OrderID: string;

  @Column({ unique: true })
  reviewId: string;

  @Column()
  ReportURL: string;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'OrderID' })
  order: OrderEntity;
} 