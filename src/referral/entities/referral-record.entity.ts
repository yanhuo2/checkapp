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
import { ReferralDepartment } from "./referral-department.entity";
import { ReferralReasonAnalysis } from "./referral-reason-analysis.entity";
import { ReferralOperationLog } from "./referral-operation-log.entity";

/**
 * 转诊记录实体
 * 核心转诊业务表
 */
@Entity("referral_records")
@Index(["orderId"])
@Index(["customerId"])
@Index(["status"])
@Index(["createdAt"])
@Index(["referralNo"])
@Index(["departmentId"])
@Index(["doctorId"])
@Index(["recommendedDeptId"])
@Index(["orderId", "recommendedDeptId"], { unique: true })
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
   */
  @Column({
    name: "referral_no",
    type: "varchar",
    length: 50,
    unique: true,
    comment: "转诊单号，格式：REF+时间戳",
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
   * 推荐科室ID
   */
  @Column({
    name: "recommended_dept_id",
    type: "int",
    nullable: true,
    comment: "推荐科室ID（关联 referral_departments）",
  })
  recommendedDeptId: number;

  /**
   * 推荐科室实体
   */
  @ManyToOne(() => ReferralDepartment, (dept) => dept.recommendedRecords)
  @JoinColumn({ name: "recommended_dept_id" })
  recommendedDepartment: ReferralDepartment;

  /**
   * 转诊科室ID
   */
  @Column({
    name: "department_id",
    type: "int",
    comment: "转诊科室ID（关联 referral_departments）",
  })
  departmentId: number;

  /**
   * 转诊科室实体
   */
  @ManyToOne(() => ReferralDepartment, (dept) => dept.referralRecords)
  @JoinColumn({ name: "department_id" })
  department: ReferralDepartment;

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
   * 建议就诊日期
   */
  @Column({
    name: "referral_date",
    type: "date",
    nullable: true,
    comment: "建议就诊日期",
  })
  referralDate: Date;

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
   * 转诊单状态
   */
  @Column({
    type: "enum",
    enum: ["pending", "approved", "completed", "cancelled"],
    default: "pending",
    comment: "转诊单状态",
  })
  status: string;

  /**
   * 审批人ID
   */
  @Column({
    name: "approved_by",
    type: "int",
    nullable: true,
    comment: "审批人ID",
  })
  approvedBy: number;

  /**
   * 审批时间
   */
  @Column({
    name: "approved_at",
    type: "timestamp",
    nullable: true,
    comment: "审批时间",
  })
  approvedAt: Date;

  /**
   * 审批意见
   */
  @Column({
    name: "approval_notes",
    type: "text",
    nullable: true,
    comment: "审批意见",
  })
  approvalNotes: string;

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
