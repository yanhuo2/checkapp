import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { SummaryEntity } from './summary.entity';
import { ExamEntity } from './exam.entity';

@Entity('Summary_Exam')
export class SummaryExamEntity {
  @Column({ primary: true })
  summaryID: string;

  @Column({ primary: true, name: 'examId' })
  examId: string;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'summaryID' })
  summary: SummaryEntity;

  @ManyToOne(() => ExamEntity)
  @JoinColumn({ name: 'examId', referencedColumnName: 'Exam_ID' })
  exam: ExamEntity;
}
