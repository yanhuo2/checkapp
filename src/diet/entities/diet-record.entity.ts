import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MealType } from './meal-type.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity('Diet_Record')
export class DietRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'Customer_ID' })
  customerId: number;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'Customer_ID' })
  customer: Customer;

  @Column()
  meal_type_id: number;

  @ManyToOne(() => MealType)
  @JoinColumn({ name: 'meal_type_id' })
  meal_type: MealType;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  calories: number;

  @Column({ type: 'timestamp' })
  record_time: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
