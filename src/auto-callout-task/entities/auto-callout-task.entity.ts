import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 自动外呼任务实体
 * 用于记录通过TCCC创建的自动外呼任务信息
 */
@Entity('auto_callout_tasks')
export class AutoCalloutTask {
  @PrimaryGeneratedColumn({ name: 'id', comment: '主键ID' })
  id: number;

  @Column({ name: 'tccc_task_id', type: 'bigint', unique: true, comment: 'TCCC任务ID' })
  tcccTaskId: number;

  @Column({ name: 'task_name', type: 'varchar', length: 255, comment: '任务名称' })
  taskName: string;

  @Column({ name: 'task_description', type: 'text', nullable: true, comment: '任务描述' })
  taskDescription: string;

  @Column({ name: 'callees', type: 'json', comment: '被叫号码列表' })
  callees: string[];

  @Column({ name: 'callers', type: 'json', comment: '主叫号码列表' })
  callers: string[];

  @Column({ name: 'ai_agent_id', type: 'int', nullable: true, comment: 'AI智能体ID' })
  aiAgentId: number;

  @Column({ name: 'ivr_id', type: 'int', nullable: true, comment: 'IVR ID' })
  ivrId: number;

  @Column({ name: 'tries', type: 'int', default: 1, comment: '重试次数' })
  tries: number;

  @Column({ name: 'not_before', type: 'bigint', comment: '最早开始时间（Unix时间戳）' })
  notBefore: number;

  @Column({ name: 'not_after', type: 'bigint', comment: '最晚结束时间（Unix时间戳）' })
  notAfter: number;

  @Column({ name: 'time_zone', type: 'varchar', length: 50, default: 'Asia/Shanghai', comment: '时区' })
  timeZone: string;

  @Column({ name: 'callee_attributes', type: 'json', nullable: true, comment: '被叫属性' })
  calleeAttributes: any[];

  @Column({ name: 'variables', type: 'json', nullable: true, comment: '用户变量' })
  variables: any[];

  @Column({ name: 'uui', type: 'varchar', length: 1024, nullable: true, comment: 'UUI' })
  uui: string;

  @Column({ name: 'available_time', type: 'json', nullable: true, comment: '可用时间配置' })
  availableTime: any;

  @Column({ name: 'created_by', type: 'int', comment: '创建人用户ID' })
  createdBy: number;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'created', comment: '任务状态' })
  status: string;

  @Column({ name: 'tccc_response', type: 'json', nullable: true, comment: 'TCCC完整响应' })
  tcccResponse: any;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}

