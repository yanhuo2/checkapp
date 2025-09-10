import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("Summary_Recheck")
export class SummaryRecheck {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "summary_id", comment: "关联Summary表的ID" })
  summaryId: number;

  @Column({ name: "months", comment: "复查间隔月数" })
  months: string;

  @Column({ name: "union_name", comment: "复查项目名称" })
  unionNames: string;

  @Column({ name: "hospital_id", comment: "复查项目名称" })
  hospitalId: number;

  @Column({ name: "system_id", comment: "复查项目名称" })
  systemId: string;

  @Column({ name: "api_id", comment: "复查项目名称" })
  apiId: string;

  @Column({
    name: "recommended_departments",
    nullable: true,
    comment: "推荐科室",
  })
  recommendedDepartments: string;

  @Column({ name: "created_at", type: "timestamp" })
  createdAt: Date;

  @Column({ name: "updated_at", type: "timestamp" })
  updatedAt: Date;
}
