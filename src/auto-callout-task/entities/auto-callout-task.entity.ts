import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AutoCalloutTaskDetail } from './auto-callout-task-detail.entity';

/**
 * 自动外呼任务实体
 * 用于保存创建的外呼任务信息
 */
@Entity('Auto_Callout_Tasks')
export class AutoCalloutTask {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'task_id', type: 'int', comment: '腾讯云返回的任务ID' })
  taskId: number;

  @Column({ type: 'varchar', length: 200, comment: '任务名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '任务描述' })
  description: string;

  @Column({ name: 'call_count', type: 'int', comment: '拨打数量（被叫号码数）' })
  callCount: number;

  @Column({ name: 'ai_agent_id', type: 'int', nullable: true, comment: 'AI智能体ID' })
  aiAgentId: number;

  @Column({ name: 'ivr_id', type: 'int', nullable: true, comment: 'IVR ID' })
  ivrId: number;

  @Column({ type: 'text', comment: '被叫号码列表（JSON数组）' })
  callees: string;

  @Column({ type: 'text', comment: '主叫号码列表（JSON数组）' })
  callers: string;

  @Column({ name: 'not_before', type: 'bigint', comment: '任务起始时间戳' })
  notBefore: number;

  @Column({ name: 'not_after', type: 'bigint', nullable: true, comment: '任务停止时间戳' })
  notAfter: number;

  @Column({ type: 'int', default: 1, comment: '最大尝试次数' })
  tries: number;

  @Column({ type: 'text', nullable: true, comment: '自定义变量（JSON）' })
  variables: string;

  @Column({ type: 'text', nullable: true, comment: '用户自定义数据' })
  uui: string;

  @Column({ name: 'callee_attributes', type: 'text', nullable: true, comment: '被叫属性（JSON）' })
  calleeAttributes: string;

  @Column({ name: 'available_time', type: 'text', nullable: true, comment: '可用时间段（JSON）' })
  availableTime: string;

  @Column({ name: 'request_params', type: 'text', nullable: true, comment: '完整的请求参数（JSON）' })
  requestParams: string;

  @Column({ name: 'response_params', type: 'text', nullable: true, comment: '完整的响应参数（JSON）' })
  responseParams: string;

  @Column({ name: 'request_id', type: 'varchar', length: 100, nullable: true, comment: '请求ID' })
  requestId: string;

  @Column({ name: 'source_task_ids', type: 'text', nullable: true, comment: '基于哪些任务进行重播（JSON数组）' })
  sourceTaskIds: string;

  @Column({ name: 'import_source', type: 'varchar', length: 50, default: 'excel', comment: '导入来源：excel/task' })
  importSource: string;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;

  @OneToMany(() => AutoCalloutTaskDetail, (detail) => detail.task)
  details: AutoCalloutTaskDetail[];
}

