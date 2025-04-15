import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Physical_Exam_Record')
export class PhysicalExamRecordEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Customer_ID', nullable: false })
  userId: number;

  @Column({ name: 'Order_ID', type: 'int', nullable: true })
  orderId: number;

  @Column({ name: 'exam_date', nullable: false })
  exam_date: Date;

  @Column({ name: 'height', type: 'decimal', precision: 5, scale: 1, nullable: true })
  height: number;

  @Column({ name: 'weight', type: 'decimal', precision: 5, scale: 1, nullable: true })
  weight: number;

  @Column({ name: 'bmi', type: 'decimal', precision: 4, scale: 1, nullable: true })
  bmi: number;

  @Column({ name: 'waist', type: 'decimal', precision: 5, scale: 1, nullable: true })
  waist: number;

  @Column({ name: 'hip', type: 'decimal', precision: 5, scale: 1, nullable: true })
  hip: number;

  @Column({ name: 'systolic_pressure', nullable: true })
  systolic_pressure: number;

  @Column({ name: 'diastolic_pressure', nullable: true })
  diastolic_pressure: number;

  @Column({ name: 'create_time', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  create_time: Date;

  @Column({ name: 'update_time', type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  update_time: Date;
} 