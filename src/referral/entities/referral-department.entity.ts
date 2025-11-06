import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from "typeorm";
import { ReferralRecord } from "./referral-record.entity";

/**
 * 转诊科室实体
 * 存储转诊科室信息（单医院部署简化版）
 */
@Entity("referral_departments")
@Index(["isActive"])
@Index(["displayOrder"])
export class ReferralDepartment {
  /**
   * 主键ID
   */
  @PrimaryGeneratedColumn({
    type: "int",
    comment: "主键ID",
  })
  id: number;

  /**
   * 科室名称
   */
  @Column({
    name: "dept_name",
    type: "varchar",
    length: 100,
    comment: "科室名称",
  })
  deptName: string;

  /**
   * 科室描述
   */
  @Column({
    type: "text",
    nullable: true,
    comment: "科室描述",
  })
  description: string;

  /**
   * 是否启用
   */
  @Column({
    name: "is_active",
    type: "boolean",
    default: true,
    comment: "是否启用",
  })
  isActive: boolean;

  /**
   * 显示顺序
   */
  @Column({
    name: "display_order",
    type: "int",
    default: 0,
    comment: "显示顺序（数字越小越靠前）",
  })
  displayOrder: number;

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
   * 关联的转诊记录（作为实际转诊科室）
   */
  @OneToMany(() => ReferralRecord, (record) => record.department)
  referralRecords: ReferralRecord[];

  /**
   * 关联的转诊记录（作为推荐科室）
   */
  @OneToMany(() => ReferralRecord, (record) => record.recommendedDepartment)
  recommendedRecords: ReferralRecord[];
}
