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
 * 转诊AI建议实体
 * 记录AI生成的转诊建议
 */
@Entity("referral_ai_suggestions")
@Index(["orderId"])
@Index(["customerId"])
@Index(["isAdopted"])
@Index(["riskLevel"])
@Index(["confidenceScore"])
@Index(["createdAt"])
export class ReferralAiSuggestion {
  /**
   * 主键ID
   */
  @PrimaryGeneratedColumn({
    type: "int",
    comment: "主键ID",
  })
  id: number;

  /**
   * 订单ID
   */
  @Column({
    name: "order_id",
    type: "int",
    comment: "订单ID",
  })
  orderId: number;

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
   * AI建议内容
   */
  @Column({
    name: "suggestion_text",
    type: "text",
    comment: "AI建议内容",
  })
  suggestionText: string;

  /**
   * 推荐科室ID列表
   */
  @Column({
    name: "recommended_dept_ids",
    type: "json",
    nullable: true,
    comment: "推荐科室ID列表（JSON数组）示例：[1, 5, 8]",
  })
  recommendedDeptIds: number[];

  /**
   * 推荐医院信息
   */
  @Column({
    name: "recommended_hospitals",
    type: "json",
    nullable: true,
    comment: "推荐医院信息（JSON数组）",
  })
  recommendedHospitals: any[];

  /**
   * 置信度分数
   */
  @Column({
    name: "confidence_score",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
    comment: "置信度分数（0-100）",
  })
  confidenceScore: number;

  /**
   * 风险等级
   */
  @Column({
    name: "risk_level",
    type: "enum",
    enum: ["low", "medium", "high", "critical"],
    nullable: true,
    comment: "风险等级",
  })
  riskLevel: string;

  /**
   * AI模型名称
   */
  @Column({
    name: "ai_model",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "AI模型名称（如：GPT-4, Claude等）",
  })
  aiModel: string;

  /**
   * AI版本号
   */
  @Column({
    name: "ai_version",
    type: "varchar",
    length: 50,
    nullable: true,
    comment: "AI版本号",
  })
  aiVersion: string;

  /**
   * 生成耗时
   */
  @Column({
    name: "generation_time",
    type: "int",
    nullable: true,
    comment: "生成耗时（毫秒）",
  })
  generationTime: number;

  /**
   * 输入数据快照
   */
  @Column({
    name: "input_data",
    type: "json",
    nullable: true,
    comment: "输入数据快照（客户健康数据）",
  })
  inputData: any;

  /**
   * 健康状况摘要
   */
  @Column({
    name: "health_summary",
    type: "text",
    nullable: true,
    comment: "健康状况摘要",
  })
  healthSummary: string;

  /**
   * 是否被采纳
   */
  @Column({
    name: "is_adopted",
    type: "boolean",
    default: false,
    comment: "是否被采纳使用",
  })
  isAdopted: boolean;

  /**
   * 采纳的转诊记录ID
   */
  @Column({
    name: "adopted_referral_id",
    type: "int",
    nullable: true,
    comment: "采纳的转诊记录ID（关联 referral_records）",
  })
  adoptedReferralId: number;

  /**
   * 采纳的转诊记录实体
   */
  @ManyToOne(() => ReferralRecord, { onDelete: "SET NULL" })
  @JoinColumn({ name: "adopted_referral_id" })
  adoptedReferral: ReferralRecord;

  /**
   * 采纳率
   */
  @Column({
    name: "adoption_rate",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
    comment: "采纳率（用于评估AI效果）",
  })
  adoptionRate: number;

  /**
   * 反馈评分
   */
  @Column({
    name: "feedback_score",
    type: "int",
    nullable: true,
    comment: "反馈评分（1-5分）",
  })
  feedbackScore: number;

  /**
   * 反馈说明
   */
  @Column({
    name: "feedback_notes",
    type: "text",
    nullable: true,
    comment: "反馈说明",
  })
  feedbackNotes: string;

  /**
   * 创建时间
   */
  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    comment: "创建时间",
  })
  createdAt: Date;
}
