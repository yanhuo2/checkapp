import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

/**
 * 随访任务操作日志实体
 * 记录随访任务状态变更等关键操作，用于审计与追溯
 */
@Entity("Followup_Task_Operation_Log")
export class FollowupTaskOperationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "task_id", type: "int", nullable: true, comment: "关联的随访任务ID" })
  taskId?: number;
  @Column({ name: "operator_id", type: "int", nullable: true, comment: "操作人ID" })
  operatorId?: number;

  @Column({ name: "operator_name", type: "varchar", length: 100, nullable: true, comment: "操作人姓名" })
  operatorName?: string;
  @Column({ name: "description", type: "text", nullable: true, comment: "操作描述（记录用户修改的字段和前后值）" })
  description?: string;

  @CreateDateColumn({ name: "create_time", comment: "操作时间" })
  createTime: Date;
}


