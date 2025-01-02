import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { SummaryExam } from '../../summary-exam/entities/summary-exam.entity';

@Entity()
export class Exam {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  examId: string;

  @Column()
  examName: string;

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.exam)
  summaryExams: SummaryExam[];
}
