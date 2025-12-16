import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from "typeorm";

/**
 * 规则版本历史实体
 */
@Entity("Followup_Task_Rule_Version")
@Index(["rule_id", "version"], { unique: true })
export class RuleVersion {
  @PrimaryGeneratedColumn({ type: "bigint", comment: "版本ID" })
  id: number;

  @Column({ type: "int", comment: "规则ID" })
  rule_id: number;

  @Column({ type: "int", comment: "版本号" })
  version: number;

  @Column({ type: "int", comment: "任务类型ID" })
  task_dict_id: number;

  @Column({ type: "text", nullable: true, comment: "规则描述" })
  description: string;

  @Column({ type: "varchar", length: 20, comment: "触发类型" })
  trigger_type: string;

  @Column({ type: "int", nullable: true, comment: "优先级" })
  priority: number;

  @Column({ type: "boolean", nullable: true, comment: "是否停止" })
  stop_on_match: boolean;

  @Column({ type: "boolean", nullable: true, comment: "是否启用" })
  enabled: boolean;

  @Column({ type: "varchar", length: 50, nullable: true, comment: "去重策略" })
  deduplication_strategy: string;

  @Column({ type: "json", nullable: true, comment: "检查任务编码" })
  check_task_codes: string[];

  @Column({ type: "json", nullable: true, comment: "数据源配置" })
  data_source_config: any;

  @Column({ type: "text", nullable: true, comment: "JavaScript脚本" })
  script: string;

  @Column({ type: "json", nullable: true, comment: "安全配置" })
  security_config: any;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
    comment: "Cron表达式",
  })
  cron_expression: string;

  @Column({ type: "varchar", length: 50, nullable: true, comment: "时区" })
  timezone: string;

  @CreateDateColumn({ name: "created_at", comment: "创建时间" })
  created_at: Date;

  @Column({ type: "varchar", length: 50, nullable: true, comment: "创建人" })
  created_by: string;

  @Column({ type: "text", nullable: true, comment: "变更说明" })
  change_note: string;
}
