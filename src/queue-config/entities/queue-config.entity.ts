import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

/**
 * 队列配置实体
 * 用于控制队列任务的启用/禁用状态
 */
@Entity("Queue_Config")
export class QueueConfig {
  @PrimaryGeneratedColumn({ name: "ID" })
  id: number;

  @Column({
    name: "queue_name",
    type: "varchar",
    length: 100,
    comment: "队列名称，对应QUEUE_NAMES中的值",
  })
  queueName: string;

  @Column({
    name: "job_type",
    type: "varchar",
    length: 100,
    comment: "任务类型，对应JOB_TYPES中的值",
  })
  jobType: string;

  @Column({
    name: "is_enabled",
    type: "tinyint",
    default: 1,
    comment: "是否启用：1-启用，0-禁用",
  })
  isEnabled: number;

  @Column({
    name: "description",
    type: "varchar",
    length: 500,
    nullable: true,
    comment: "配置描述",
  })
  description: string;

  @Column({
    name: "category",
    type: "varchar",
    length: 50,
    nullable: true,
    comment:
      "分类：order_sync-订单同步，health_record-健康记录，followup_task-随访任务等",
  })
  category: string;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    comment: "创建时间",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp",
    comment: "更新时间",
  })
  updatedAt: Date;
}
