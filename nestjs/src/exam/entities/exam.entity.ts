import { Entity, Column, OneToMany } from 'typeorm';
import { SummaryExam } from '../../summary-exam/entities/summary-exam.entity';

@Entity('Exam')
export class Exam {
  @Column({ primary: true, name: 'examId' })
  examId: string;

  @Column({ name: 'examName', length: 200 })
  examName: string;

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.exam)
  summaryExams: SummaryExam[];
}
