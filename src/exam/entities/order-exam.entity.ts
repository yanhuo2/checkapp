import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Order_Exam')
export class OrderExam {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  orderId: number;

  @Column({ name: 'ExamID' })
  examId: number;

  @Column({ name: 'hospital_id' })
  hospitalId: number;

  @Column({ name: 'system_id' })
  systemId: number;

  @Column({ name: 'api_id', nullable: true })
  apiId: number;
} 