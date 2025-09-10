import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("Summary_AiDify_Recheck")
export class SummaryAiDifyRecheck {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "SummaryAiDifyID", comment: "Summary_AiDify外键" })
  SummaryAiDifyID: number;

  @Column({ name: "Months", comment: "复查间隔月数" })
  months: string;

  @Column({ name: "UnionNames", comment: "复查项目名称" })
  unionNames: string;

  @Column({
    name: "RecommendedDepartments",
    nullable: true,
    comment: "推荐科室",
  })
  departments: string;
}
