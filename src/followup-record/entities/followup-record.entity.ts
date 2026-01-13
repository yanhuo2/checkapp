import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

/**
 * 随访记录实体
 * 对应数据库表 Followup_Record
 */
@Entity('Followup_Record')
export class FollowupRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'task_id', comment: '关联的随访任务ID' })
  taskId: number;

  @Column({ name: 'customer_id', comment: '客户ID' })
  customerId: number;

  @Column({ name: 'staff_id', comment: '执行人员ID' })
  staffId: number;

  @Column({ name: 'content', type: 'text', comment: '随访内容' })
  content: string;

  @Column({ name: 'contact_method', comment: '联系方式' })
  contactMethod: string;

  @Column({ name: 'contact_result', comment: '联系结果' })
  contactResult: string;

  @Column({ name: 'call_duration', nullable: true, comment: '通话时长（秒）' })
  callDuration: number;

  @Column({ name: 'customer_cooperation', nullable: true, comment: '客户配合度（1-5分）' })
  customerCooperation: number;

  @Column({ name: 'has_recording', type: 'tinyint', nullable: true, default: 0, comment: '是否有录音' })
  hasRecording: number;

  @Column({ name: 'recording_id', nullable: true, comment: '录音ID' })
  recordingId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 128, nullable: true, comment: '通话会话ID，用于关联录音记录表' })
  sessionId: string;

  @Column({ name: 'session_sync_retry_count', type: 'int', default: 0, comment: 'SessionId同步重试次数，超过阈值后不再尝试' })
  sessionSyncRetryCount: number;

  @Column({ name: 'payment_method', nullable: true, comment: '支付方式（三级联动选项）' })
  paymentMethod: string;

  @Column({ name: 'amount', type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '金额（元）' })
  amount: number;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;

  // 关联的文件列表
  @OneToMany('FollowupRecordFile', 'record')
  files: any[];
}
