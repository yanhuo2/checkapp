import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Physical_Exam_Record')
export class PhysicalExamRecordEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Customer_ID' })
  userId: number;

  @Column({ name: 'Order_ID', nullable: true })
  orderId: number;

  @Column({ name: 'exam_date' })
  exam_date: Date;

  @Column({
    name: 'height',
    type: 'decimal',
    precision: 5,
    scale: 1,
    nullable: true,
  })
  height: number;

  @Column({
    name: 'weight',
    type: 'decimal',
    precision: 5,
    scale: 1,
    nullable: true,
  })
  weight: number;

  @Column({
    name: 'bmi',
    type: 'decimal',
    precision: 4,
    scale: 1,
    nullable: true,
  })
  bmi: number;

  @Column({
    name: 'bust',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  bust: number;

  @Column({
    name: 'waist',
    type: 'decimal',
    precision: 5,
    scale: 1,
    nullable: true,
  })
  waist: number;

  @Column({
    name: 'hip',
    type: 'decimal',
    precision: 5,
    scale: 1,
    nullable: true,
  })
  hip: number;

  @Column({ name: 'systolic_pressure', nullable: true })
  systolic_pressure: number;

  @Column({ name: 'diastolic_pressure', nullable: true })
  diastolic_pressure: number;

  @Column({ name: 'create_time' })
  create_time: Date;

  @Column({ name: 'update_time' })
  update_time: Date;
}