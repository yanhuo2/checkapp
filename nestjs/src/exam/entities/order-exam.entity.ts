import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Order_Exam')
export class OrderExam {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  OrderID: number;

  @Column({ name: 'ExamID' })
  ExamID: number;

  @Column({ name: 'hospital_id', default: 1 })
  hospital_id: number;

  @Column({ name: 'system_id', default: 1 })
  system_id: number;

  @Column({ name: 'api_id', nullable: true })
  api_id: number;
} 