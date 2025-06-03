import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Summary } from '../../summary/entities/summary.entity';
import { Exam } from '../../exam/entities/exam.entity';

@Entity('Summary_Exam')
export class SummaryExam {
  @Column({ primary: true, name: 'summaryID' })
  summaryId: string;

  @Column({ primary: true, name: 'examId' })
  examId: string;

  @ManyToOne(() => Summary)
  @JoinColumn({ name: 'summaryID', referencedColumnName: 'summaryId' })
  summary: Summary;

  @ManyToOne(() => Exam)
  @JoinColumn({ name: 'examId', referencedColumnName: 'Exam_ID' })
  exam: Exam;
}
