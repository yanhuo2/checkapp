import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from "typeorm";

/**
 * 规则执行日志实体
 */
@Entity("Followup_Task_Rule_Execution_Log")
@Index(["rule_id", "execution_time"])
@Index(["trigger_type", "trigger_id"])
@Index(["status", "execution_time"])
export class RuleExecutionLog {
  @PrimaryGeneratedColumn({ type: "bigint", comment: "日志ID" })
  id: number;

  @Column({ type: "int", comment: "规则ID" })
  rule_id: number;

  @Column({ type: "varchar", length: 20, comment: "触发类型" })
  trigger_type: string;

  @Column({ type: "int", nullable: true, comment: "触发ID（订单ID或批次ID）" })
  trigger_id: number;

  @CreateDateColumn({ name: "execution_time", comment: "执行时间" })
  execution_time: Date;

  @Column({ type: "int", nullable: true, comment: "执行时长（毫秒）" })
  execution_duration: number;

  @Column({
    type: "enum",
    enum: ["SUCCESS", "FAILED", "SKIPPED"],
    comment: "执行状态",
  })
  status: "SUCCESS" | "FAILED" | "SKIPPED";

  @Column({ type: "boolean", default: false, comment: "是否匹配" })
  matched: boolean;

  @Column({ type: "int", default: 0, comment: "生成的任务数量" })
  tasks_generated: number;

  @Column({ type: "text", nullable: true, comment: "错误信息" })
  error_message: string;

  @Column({
    type: "json",
    nullable: true,
    comment: "执行上下文快照（用于调试）",
  })
  context_data: any;
}
