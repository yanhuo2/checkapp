import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Dictionary } from '../../dictionary/entities/dictionary.entity';

@Entity('Customer_Medical_History')
export class CustomerMedicalHistory {
  @PrimaryGeneratedColumn({ name: 'history_id' })
  historyId: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @Column({ name: 'dict_id' })
  dictId: number;

  @ManyToOne(() => Dictionary)
  @JoinColumn({ name: 'dict_id' })
  dictionary: Dictionary;

  @Column({ name: 'content', type: 'text' })
  content: string;

  @Column({ name: 'operator', length: 50, nullable: true })
  operator: string;

  @Column({ name: 'operator_id', nullable: true })
  operator_id: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
} 