import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';
import { SummaryExam } from '../../summary-exam/entities/summary-exam.entity';

@Entity()
export class SummaryEntity {
  @PrimaryColumn()
  summaryID: string;

  @Column()
  diagnosisCode: string;

  @Column()
  diagnosisName: string;

  @Column()
  summaryAdvise: string;

  @Column()
  consultAdvise: string;

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.summary)
  summaryExams: SummaryExam[];
}
