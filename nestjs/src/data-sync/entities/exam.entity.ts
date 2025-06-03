import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Exam')
export class ExamEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Order_ID' })
  Order_ID: string;

  @Column({ name: 'Exam_ID' })
  Exam_ID: string;

  @Column({ name: 'Exam_Name' })
  Exam_Name: string;

  @Column({ name: 'Report_Datetime', nullable: true })
  Report_Datetime: Date;

  @Column({ name: 'Review_Datetime', nullable: true })
  Review_Datetime: Date;

  @Column({ name: 'hospital_id' })
  hospital_id: number;

  @Column({ name: 'system_id' })
  system_id: number;

  @Column({ name: 'api_id' })
  api_id: number;

  @Column({ name: 'Created_at', nullable: true })
  Created_at: Date;

  @Column({ name: 'Updated_at', nullable: true })
  Updated_at: Date;

  @Column({ name: 'ReportURL', nullable: true })
  ReportURL: string;
}
