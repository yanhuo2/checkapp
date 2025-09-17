import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';

export enum HealthPlanType {
  CARDIOVASCULAR = 'cardiovascular',
  CANCER = 'cancer',
  METABOLISM = 'metabolism',
  MUSCULOSKELETAL = 'musculoskeletal',
  MENOPAUSE = 'menopause'
}

export enum HealthPlanStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending_review',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

@Entity('health_plans')
export class HealthPlan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({
    type: 'enum',
    enum: HealthPlanType,
    comment: '方案类型'
  })
  type: HealthPlanType;

  @Column({ type: 'text', comment: '方案标题' })
  title: string;

  @Column({ type: 'longtext', comment: '方案内容' })
  content: string;

  @Column({
    type: 'enum',
    enum: HealthPlanStatus,
    default: HealthPlanStatus.DRAFT,
    comment: '方案状态'
  })
  status: HealthPlanStatus;

  @Column({ type: 'int', default: 1, comment: '版本号' })
  version: number;

  @Column({ type: 'text', nullable: true, comment: '备注' })
  remark: string;

  @Column({ name: 'created_by', type: 'varchar', length: 100, comment: '创建人' })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'varchar', length: 100, comment: '更新人' })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}
