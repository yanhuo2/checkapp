import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from "typeorm";
import { ReviewSummary } from "../../review-summary/entities/review-summary.entity";
import { SummaryExam } from "../../summary-exam/entities/summary-exam.entity";

@Entity("Summary")
export class Summary {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "diagnosisCode" })
  diagnosisCode: string;

  @Column({ name: "diagnosisName", length: 200 })
  diagnosisName: string;

  @Column({ name: "summaryAdvise", type: "text" })
  summaryAdvise: string;

  @Column({ name: "consultAdvise", type: "text" })
  consultAdvise: string;

  @Column({ name: "isCritical", nullable: true })
  isCritical: number;

  @Column({
    name: "sort",
    type: "int",
    default: 0,
    comment: "排序字段，用于阳性指标显示顺序",
  })
  sort: number;

  @Column({ name: "hospital_id", default: 1 })
  hospitalId: number;

  @Column({ name: "system_id", default: 1 })
  systemId: number;

  @Column({ name: "api_id" })
  apiId: number;

  @OneToMany(() => ReviewSummary, (reviewSummary) => reviewSummary.summary)
  reviewSummaries: ReviewSummary[];

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.summary)
  summaryExams: SummaryExam[];
}
