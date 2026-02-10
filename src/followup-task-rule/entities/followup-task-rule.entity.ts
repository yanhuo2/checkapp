import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";

/**
 * 随访任务规则配置实体
 */
@Entity("Followup_Task_Rule")
export class FollowupTaskRule {
  @PrimaryGeneratedColumn({ comment: "规则ID" })
  id: number;

  @Column({ name: "task_dict_id", comment: "关联的任务类型ID" })
  task_dict_id: number;

  @ManyToOne(() => FollowupTaskDict)
  @JoinColumn({ name: "task_dict_id" })
  taskDict: FollowupTaskDict;

  @Column({ type: "text", nullable: true, comment: "规则描述" })
  description: string;

  @Column({
    type: "enum",
    enum: ["ORDER_SYNC", "SCHEDULED", "MANUAL"],
    comment: "触发类型：订单同步/定时任务/手动触发",
  })
  trigger_type: "ORDER_SYNC" | "SCHEDULED" | "MANUAL";

  @Column({ type: "int", default: 100, comment: "执行优先级（越小越优先）" })
  priority: number;

  @Column({
    type: "boolean",
    default: true,
    comment: "匹配后是否停止执行后续规则",
  })
  stop_on_match: boolean;

  @Column({ type: "boolean", default: true, comment: "是否启用" })
  enabled: boolean;

  @Column({
    type: "enum",
    enum: [
      "NONE",
      "CHECK_TODAY",
      "CHECK_TODAY_SAME_TYPE",
      "CHECK_TODAY_ANY_TYPE",
    ],
    default: "CHECK_TODAY_SAME_TYPE",
    comment: "去重策略",
  })
  deduplication_strategy:
    | "NONE"
    | "CHECK_TODAY"
    | "CHECK_TODAY_SAME_TYPE"
    | "CHECK_TODAY_ANY_TYPE";

  @Column({
    type: "json",
    nullable: true,
    comment: "需要检查的任务类型编码列表",
  })
  check_task_codes: string[];

  @Column({
    type: "json",
    nullable: true,
    comment:
      "合并配置：{ strategy: 'SKIP', note_template: '[${taskName}] ${note}' }",
  })
  merge_config: {
    note_template?: string;
  };

  @Column({
    type: "enum",
    enum: ["CONFIG", "SQL"],
    default: "CONFIG",
    comment: "数据源类型：CONFIG=配置式查询，SQL=原生SQL查询",
  })
  data_source_type: "CONFIG" | "SQL";

  @Column({ type: "json", nullable: true, comment: "数据源配置" })
  data_source_config: any;

  @Column({ type: "text", nullable: true, comment: "原生SQL查询语句" })
  raw_sql: string;

  @Column({ type: "text", comment: "JavaScript脚本" })
  script: string;

  @Column({
    type: "datetime",
    nullable: true,
    comment: "最后执行时间",
  })
  last_executed_at: Date;

  @Column({
    type: "json",
    nullable: true,
    comment: "安全配置（超时、内存限制等）",
  })
  security_config: {
    timeout?: number;
    memoryLimit?: string;
    allowedServices?: string[];
  };

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
    comment: "Cron表达式",
  })
  cron_expression: string;

  @Column({
    type: "varchar",
    length: 50,
    default: "Asia/Shanghai",
    comment: "时区",
  })
  timezone: string;

  @CreateDateColumn({ name: "created_at", comment: "创建时间" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at", comment: "更新时间" })
  updated_at: Date;

  @Column({
    type: "varchar",
    length: 50,
    default: "system",
    comment: "创建人",
  })
  created_by: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "更新人",
  })
  updated_by: string;

  @Column({ type: "int", default: 1, comment: "版本号" })
  version: number;
}
