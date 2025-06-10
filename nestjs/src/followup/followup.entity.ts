import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';

@Entity('Followup')
export class Followup {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @Column({ name: 'dict_id' })
  dictId: number;

  @Column({ name: 'followup_role', nullable: true })
  followupRole: string;

  @Column({ name: 'role_id', nullable: true })
  roleId: number;

  @Column({ name: 'staff_id', nullable: true })
  staffId: number;

  @Column({ name: 'followup_date', type: 'date' })
  followupDate: Date;

  @Column({ name: 'content', type: 'longtext', nullable: true })
  content: string;

  @Column({ name: 'next_followup_date', type: 'date', nullable: true })
  nextFollowupDate: Date;

  @Column({ name: 'status_dict_id' })
  statusDictId: number;

  @Column({
    name: 'operator_at',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  operatorAt: Date;

  @Column({ name: 'operator_by', nullable: true })
  operatorBy: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
} 