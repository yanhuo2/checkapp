import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('Exam')
export class ExamEntity {
  @PrimaryColumn()
  examId: string;

  @Column()
  examName: string;
} 