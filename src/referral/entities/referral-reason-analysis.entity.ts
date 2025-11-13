import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { ReferralRecord } from "./referral-record.entity";

/**
 * 转诊原因分析实体
 * 可手动添加/修改/删除转诊原因
 */
@Entity("referral_reason_analysis")
@Index(["referralId"])
@Index(["orderId"])
@Index(["severity"])
@Index(["source"])
@Index(["sortOrder"])
export class ReferralReasonAnalysis {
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
    nullable: true,
    comment: "转诊记录ID（关联 referral_records），允许为空以支持按订单维护",
  })
  referralId: number;

  /**
   * 订单ID
   */
  @Column({
    name: "order_id",
    type: "int",
    nullable: true,
    comment: "订单ID（体检订单），用于实现同一订单的原因批量维护",
  })
  orderId: number;

  /**
   * 转诊记录实体
   */
  @ManyToOne(() => ReferralRecord, (record) => record.reasons, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "referral_id" })
  referral: ReferralRecord;

  /**
   * 原因描述
   */
  @Column({
    name: "reason_description",
    type: "text",
    comment: "原因描述",
  })
  reasonDescription: string;

  /**
   * 严重程度
   */
  @Column({
    type: "enum",
    enum: ["low", "medium", "high"],
    default: "medium",
    comment: "严重程度：low-轻度, medium-中度, high-重度",
  })
  severity: string;

  /**
   * 来源
   */
  @Column({
    type: "enum",
    enum: ["manual", "ai", "system"],
    default: "manual",
    comment: "来源：manual-手动, ai-AI生成, system-系统自动",
  })
  source: string;

  /**
   * 排序顺序
   */
  @Column({
    name: "sort_order",
    type: "int",
    default: 0,
    comment: "排序顺序（数字越小越靠前）",
  })
  sortOrder: number;

  /**
   * 健康指标类型
   */
  @Column({
    name: "health_indicator_type",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "健康指标类型（如：血压、血脂、BMI等）",
  })
  healthIndicatorType: string;

  /**
   * 健康指标值
   */
  @Column({
    name: "health_indicator_value",
    type: "varchar",
    length: 100,
    nullable: true,
    comment: "健康指标值",
  })
  healthIndicatorValue: string;

  /**
   * 建议/提示文本
   */
  @Column({
    type: "text",
    nullable: true,
    comment: "建议/提示文本，显示在转诊原因下方",
  })
  suggestion: string;

  /**
   * 推荐科室标识
   */
  @Column({
    name: "recommended_department_key",
    type: "varchar",
    length: 100,
    nullable: true,
    comment: "推荐科室标识",
  })
  recommendedDepartmentKey: string;

  /**
   * 推荐科室名称
   */
  @Column({
    name: "recommended_department_name",
    type: "varchar",
    length: 255,
    nullable: true,
    comment: "推荐科室名称",
  })
  recommendedDepartmentName: string;

  /**
   * 推荐科室图标
   */
  @Column({
    name: "recommended_department_icon",
    type: "varchar",
    length: 100,
    nullable: true,
    comment: "推荐科室图标类名",
  })
  recommendedDepartmentIcon: string;

  /**
   * 推荐科室描述
   */
  @Column({
    name: "recommended_department_description",
    type: "text",
    nullable: true,
    comment: "推荐科室描述",
  })
  recommendedDepartmentDescription: string;

  /**
   * 推荐科室图标颜色
   */
  @Column({
    name: "recommended_department_icon_color",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "推荐科室图标颜色",
  })
  recommendedDepartmentIconColor: string;

  /**
   * 创建人ID
   */
  @Column({
    name: "created_by",
    type: "int",
    nullable: true,
    comment: "创建人ID",
  })
  createdBy: number;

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
}
