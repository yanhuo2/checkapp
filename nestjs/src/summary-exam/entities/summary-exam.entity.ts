import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { SummaryEntity as Summary } from '../../summary/entities/summary.entity';
import { Exam } from '../../exam/entities/exam.entity';

@Entity()
export class SummaryExam {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Summary, (summary) => summary.summaryExams)
  @JoinColumn({ name: 'summaryID' })
  summary: Summary;

  @ManyToOne(() => Exam, (exam) => exam.summaryExams)
  @JoinColumn({ name: 'examId' })
  exam: Exam;
}
