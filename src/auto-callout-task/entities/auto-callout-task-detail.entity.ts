import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { AutoCalloutTask } from './auto-callout-task.entity';

/**
 * 自动外呼任务详情实体
 * 用于保存每个被叫号码的详细信息
 */
@Entity('Auto_Callout_Task_Details')
@Index(['taskId'])
@Index(['phone'])
export class AutoCalloutTaskDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'task_id', type: 'int', comment: '关联的任务ID' })
  taskId: number;

  @Column({ type: 'varchar', length: 50, comment: '被叫号码' })
  phone: string;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '姓名' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '其他属性（JSON格式）' })
  attributes: string;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @ManyToOne(() => AutoCalloutTask, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' })
  task: AutoCalloutTask;
}

