import { Entity, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Summary } from '../../summary/entities/summary.entity';
import { Exam } from '../../exam/entities/exam.entity';

@Entity('Summary_Exam')
export class SummaryExam {
  @PrimaryColumn({ name: 'summaryID' })
  summaryID: number;

  @PrimaryColumn({ name: 'examId' })
  examId: number;

  @ManyToOne(() => Summary)
  @JoinColumn({ name: 'summaryID', referencedColumnName: 'ID' })
  summary: Summary;

  @ManyToOne(() => Exam)
  @JoinColumn({ name: 'examId', referencedColumnName: 'ID' })
  exam: Exam;
}
