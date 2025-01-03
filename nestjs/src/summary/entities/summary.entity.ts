import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { SummaryExam } from '../../summary-exam/entities/summary-exam.entity';

@Entity()
export class Summary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  content: string;

  @Column()
  createdAt: Date;

  @OneToMany(() => SummaryExam, (summaryExam) => summaryExam.summary)
  summaryExams: SummaryExam[];
}
