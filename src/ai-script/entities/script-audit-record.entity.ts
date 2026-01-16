import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

/**
 * 话术审核记录实体
 * 对应数据库表 Script_Audit_Records
 */
@Entity("Script_Audit_Records")
export class ScriptAuditRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    name: "script_id",
    type: "bigint",
    comment: "话术ID（AI_Script_Records表的id）",
  })
  scriptId: number;

  @Column({
    name: "followup_task_id",
    type: "bigint",
    nullable: true,
    comment: "随访任务ID",
  })
  followupTaskId: number;

  @Column({ name: "auditor_id", type: "bigint", comment: "审核人ID" })
  auditorId: number;

  @Column({
    name: "auditor_name",
    type: "varchar",
    length: 100,
    comment: "审核人姓名",
  })
  auditorName: string;

  @Column({
    name: "is_approved",
    type: "boolean",
    default: true,
    comment: "是否通过审核",
  })
  isApproved: boolean;

  @Column({
    name: "audit_comments",
    type: "text",
    nullable: true,
    comment: "审核意见",
  })
  auditComments: string;

  @CreateDateColumn({ name: "audit_time", comment: "审核时间" })
  auditTime: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
