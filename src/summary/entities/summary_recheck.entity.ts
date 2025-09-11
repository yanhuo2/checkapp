import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("Summary_Recheck")
export class SummaryRecheck {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "summary_id", comment: "关联Summary表的ID" })
  summaryId: number;

  @Column({ name: "months", comment: "复查间隔月数" })
  months: number;

  @Column({ name: "union_name", comment: "复查项目名称" })
  unionNames: string;

  @Column({ name: "hospital_id" })
  hospitalId: number;

  @Column({ name: "system_id" })
  systemId: number;

  @Column({ name: "api_id" })
  apiId: number;

  @Column({
    name: "recommended_departments",
    nullable: true,
    comment: "推荐科室",
  })
  recommendedDepartments: string;

  @Column({
    name: "data_source",
    default: "dataSync",
    nullable: true,
    comment: "数据来源,默认是数据同步DataSync,可选项为AiGnerated",
  })
  dataSource: string;

  @Column({ name: "created_at", type: "timestamp" })
  createdAt: Date;

  @Column({ name: "updated_at", type: "timestamp" })
  updatedAt: Date;
}
