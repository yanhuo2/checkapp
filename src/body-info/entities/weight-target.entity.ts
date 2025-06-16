import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Weight_Target')
export class WeightTarget {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'Customer_ID' })
  customer_id: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  target_weight: number;

  @Column({ type: 'date' })
  target_date: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
