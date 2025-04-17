import { Entity, Column, OneToMany } from 'typeorm';
import { ReviewSummary } from '../../review-summary/entities/review-summary.entity';
import { SummaryExam } from '../../summary-exam/entities/summary-exam.entity';

@Entity('Summary')
export class Summary {
  @Column({ primary: true, name: 'summaryID' })
  summaryId: string;

  @Column({ name: 'diagnosisCode' })
  diagnosisCode: string;

  @Column({ name: 'diagnosisName', length: 200 })
  diagnosisName: string;

  @Column({ name: 'summaryAdvise', type: 'text' })
  summaryAdvise: string;

  @Column({ name: 'consultAdvise', type: 'text' })
  consultAdvise: string;

  @OneToMany(() => ReviewSummary, (reviewSummary) => reviewSummary.summary)
  reviewSummaries: ReviewSummary[];

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.summary)
  summaryExams: SummaryExam[];
}
