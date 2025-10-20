import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Summary_AiDify')
export class SummaryAiDify {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'SummaryID' })
  summaryId: number;

  // 复查间隔（月）
  @Column({ name: 'Interval', type: 'int', nullable: true })
  interval: number;

  @Column({ name: 'DiagnosisName', nullable: true })
  diagnosisName: string;

  @Column({ name: 'Content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'Food', nullable: true })
  food: string;

  @Column({ name: 'Exercise', nullable: true })
  exercise: string;

  @Column({ name: 'CreateTime', nullable: true, type: 'datetime' })
  createtime: Date;
} 