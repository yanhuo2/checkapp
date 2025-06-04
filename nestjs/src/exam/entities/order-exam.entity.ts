import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Order_Exam')
export class OrderExam {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  OrderID: number;

  @Column({ name: 'ExamID' })
  ExamID: number;

  @Column({ name: 'hospital_id' })
  hospital_id: number;

  @Column({ name: 'system_id' })
  system_id: number;

  @Column({ name: 'api_id', nullable: true })
  api_id: number;
} 