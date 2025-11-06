import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { ReferralRecord } from "./referral-record.entity";

/**
 * 转诊操作日志实体
 * 记录所有转诊相关操作
 */
@Entity("referral_operation_logs")
@Index(["referralId"])
@Index(["operatorId"])
@Index(["operationType"])
@Index(["createdAt"])
@Index(["operationResult"])
export class ReferralOperationLog {
  /**
   * 主键ID
   */
  @PrimaryGeneratedColumn({
    type: "int",
    comment: "主键ID",
  })
  id: number;

  /**
   * 转诊记录ID
   */
  @Column({
    name: "referral_id",
    type: "int",
    comment: "转诊记录ID（关联 referral_records）",
  })
  referralId: number;

  /**
   * 转诊记录实体
   */
  @ManyToOne(() => ReferralRecord, (record) => record.operationLogs, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "referral_id" })
  referral: ReferralRecord;

  /**
   * 操作类型
   */
  @Column({
    name: "operation_type",
    type: "varchar",
    length: 50,
    comment:
      "操作类型（create-创建, update-更新, delete-删除, print-打印, approve-审批等）",
  })
  operationType: string;

  /**
   * 操作内容描述
   */
  @Column({
    name: "operation_content",
    type: "text",
    nullable: true,
    comment: "操作内容描述（JSON格式记录变更详情）",
  })
  operationContent: string;

  /**
   * 操作人ID
   */
  @Column({
    name: "operator_id",
    type: "int",
    nullable: true,
    comment: "操作人ID",
  })
  operatorId: number;

  /**
   * 操作人姓名
   */
  @Column({
    name: "operator_name",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "操作人姓名",
  })
  operatorName: string;

  /**
   * 操作人角色
   */
  @Column({
    name: "operator_role",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "操作人角色",
  })
  operatorRole: string;

  /**
   * IP地址
   */
  @Column({
    name: "ip_address",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "IP地址",
  })
  ipAddress: string;

  /**
   * 用户代理
   */
  @Column({
    name: "user_agent",
    type: "text",
    nullable: true,
    comment: "用户代理（浏览器信息）",
  })
  userAgent: string;

  /**
   * 操作结果
   */
  @Column({
    name: "operation_result",
    type: "enum",
    enum: ["success", "failed"],
    default: "success",
    comment: "操作结果",
  })
  operationResult: string;

  /**
   * 错误信息
   */
  @Column({
    name: "error_message",
    type: "text",
    nullable: true,
    comment: "错误信息（如果失败）",
  })
  errorMessage: string;

  /**
   * 操作时间
   */
  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    comment: "操作时间",
  })
  createdAt: Date;
}
