import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from "typeorm";
import { Customer } from "../../customer/entities/customer.entity";
import { Order } from "../../order/entities/order.entity";
import { User } from "../../user/entities/user.entity";
import { ReferralReasonAnalysis } from "./referral-reason-analysis.entity";
import { ReferralOperationLog } from "./referral-operation-log.entity";

/**
 * 转诊记录实体
 * 核心转诊业务表
 */
@Entity("referral_records")
@Index(["orderId"])
@Index(["customerId"])
@Index(["createdAt"])
@Index(["referralNo"])
@Index(["doctorId"])
export class ReferralRecord {
  /**
   * 主键ID
   */
  @PrimaryGeneratedColumn({
    type: "int",
    comment: "主键ID",
  })
  id: number;

  /**
   * 转诊单号
   * 格式：A000001，数字累加，达到上限后字母升位（A-Z, AA-ZZ等）
   */
  @Column({
    name: "referral_no",
    type: "varchar",
    length: 50,
    unique: true,
    comment: "转诊单号，格式：A000001，数字累加，达到上限后字母升位",
  })
  referralNo: string;

  /**
   * 订单ID
   */
  @Column({
    name: "order_id",
    type: "int",
    comment: "订单ID（体检订单）",
  })
  orderId: number;

  /**
   * 订单实体
   */
  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order;

  /**
   * 客户ID
   */
  @Column({
    name: "customer_id",
    type: "int",
    comment: "客户ID",
  })
  customerId: number;

  /**
   * 客户实体
   */
  @ManyToOne(() => Customer)
  @JoinColumn({ name: "customer_id" })
  customer: Customer;

  /**
   * 转诊科室名称
   */
  @Column({
    name: "department_name",
    type: "varchar",
    length: 255,
    nullable: true,
    comment: "转诊科室名称",
  })
  departmentName: string;

  /**
   * 申请医生ID
   */
  @Column({
    name: "doctor_id",
    type: "int",
    comment: "申请医生ID（关联 users 表）",
  })
  doctorId: number;

  /**
   * 申请医生实体
   */
  @ManyToOne(() => User)
  @JoinColumn({ name: "doctor_id" })
  doctor: User;

  /**
   * 转诊日期
   */
  @Column({
    name: "referral_date",
    type: "datetime",
    nullable: true,
    comment: "转诊日期",
  })
  referralDate: Date;

  /**
   * 期望就诊日期
   */
  @Column({
    name: "expected_visit_date",
    type: "datetime",
    nullable: true,
    comment: "期望就诊日期",
  })
  expectedVisitDate: Date;

  /**
   * 预约电话
   */
  @Column({
    name: "appointment_phone",
    type: "varchar",
    length: 20,
    nullable: true,
    comment: "预约电话（预留）",
  })
  appointmentPhone: string;

  /**
   * 预约状态
   */
  @Column({
    name: "appointment_status",
    type: "enum",
    enum: ["none", "pending", "confirmed", "cancelled"],
    default: "none",
    comment: "预约状态（预留）",
  })
  appointmentStatus: string;

  /**
   * 通知状态
   */
  @Column({
    name: "notification_status",
    type: "enum",
    enum: ["none", "sent", "failed"],
    default: "none",
    comment: "通知状态（预留）",
  })
  notificationStatus: string;

  /**
   * AI建议
   */
  @Column({
    name: "ai_suggestion",
    type: "text",
    nullable: true,
    comment: "AI生成的转诊建议",
  })
  aiSuggestion: string;

  /**
   * AI模型版本
   */
  @Column({
    name: "ai_model_version",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "AI模型版本号",
  })
  aiModelVersion: string;

  /**
   * 备注说明
   */
  @Column({
    type: "text",
    nullable: true,
    comment: "备注说明",
  })
  notes: string;

  /**
   * 转诊描述
   */
  @Column({
    name: "referral_description",
    type: "text",
    nullable: true,
    comment: "转诊描述，记录人工填写的转诊详情",
  })
  referralDescription: string;

  /**
   * 优先级
   */
  @Column({
    type: "enum",
    enum: ["urgent", "high", "normal"],
    default: "normal",
    comment: "转诊优先级：urgent(紧急)、high(高)、normal(正常)",
  })
  priority: string;

  /**
   * 转诊单状态
   */
  @Column({
    type: "enum",
    enum: ["submitted", "revoked", "deleted"],
    default: "submitted",
    comment: "转诊单状态：submitted(已提交)、revoked(已撤回)、deleted(已删除)",
  })
  status: string;

  /**
   * 提交时间
   */
  @Column({
    name: "submitted_at",
    type: "timestamp",
    nullable: true,
    comment: "提交时间（首次提交或重新提交时更新）",
  })
  submittedAt: Date;

  /**
   * 撤回时间
   */
  @Column({
    name: "revoked_at",
    type: "timestamp",
    nullable: true,
    comment: "撤回时间",
  })
  revokedAt: Date;

  /**
   * 撤回原因
   */
  @Column({
    name: "revoke_reason",
    type: "text",
    nullable: true,
    comment: "撤回原因",
  })
  revokeReason: string;

  /**
   * 撤回人ID
   */
  @Column({
    name: "revoked_by_id",
    type: "int",
    nullable: true,
    comment: "撤回人ID（关联 users 表）",
  })
  revokedById: number;

  /**
   * 撤回人实体
   */
  @ManyToOne(() => User)
  @JoinColumn({ name: "revoked_by_id" })
  revokedBy: User;

  /**
   * 删除时间（软删除）
   */
  @Column({
    name: "deleted_at",
    type: "timestamp",
    nullable: true,
    comment: "删除时间（软删除标记）",
  })
  deletedAt: Date;

  /**
   * 创建时间
   */
  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    comment: "创建时间",
  })
  createdAt: Date;

  /**
   * 更新时间
   */
  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp",
    comment: "更新时间",
  })
  updatedAt: Date;

  /**
   * 关联的转诊原因
   */
  @OneToMany(() => ReferralReasonAnalysis, (reason) => reason.referral)
  reasons: ReferralReasonAnalysis[];

  /**
   * 关联的操作日志
   */
  @OneToMany(() => ReferralOperationLog, (log) => log.referral)
  operationLogs: ReferralOperationLog[];
}
