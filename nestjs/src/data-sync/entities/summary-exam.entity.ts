import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { SummaryEntity } from './summary.entity';
import { ExamEntity } from './exam.entity';

@Entity('Summary_Exam')
export class SummaryExamEntity {
  @PrimaryColumn({ name: 'summaryID' })
  summaryID: number;

  @PrimaryColumn({ name: 'examId' })
  examId: number;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'summaryID', referencedColumnName: 'ID' })
  summary: SummaryEntity;

  @ManyToOne(() => ExamEntity)
  @JoinColumn({ name: 'examId', referencedColumnName: 'ID' })
  exam: ExamEntity;
}
