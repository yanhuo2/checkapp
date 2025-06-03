import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Exam_Details')
export class ExamDetails {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Order_ID' })
  Order_ID: number;

  @Column({ name: 'Exam_Main_ID', nullable: true })
  Exam_Main_ID: number;

  @Column({ name: 'Item_Name', nullable: true })
  Item_Name: string;

  @Column({ name: 'Text_Value', type: 'longtext', nullable: true })
  Text_Value: string;

  @Column({ name: 'Diagnosis', nullable: true })
  Diagnosis: string;

  @Column({ name: 'Unit', nullable: true })
  Unit: string;

  @Column({ name: 'Ref_Range', nullable: true })
  Ref_Range: string;

  @Column({ name: 'Hint', nullable: true })
  Hint: string;

  @Column({ name: 'Result_Flag', nullable: true })
  Result_Flag: string;

  @Column({ name: 'Is_Risk', nullable: true })
  Is_Risk: boolean;

  @Column({ name: 'Sort', nullable: true })
  Sort: number;

  @Column({ name: 'hospital_id' })
  hospital_id: number;

  @Column({ name: 'system_id' })
  system_id: number;

  @Column({ name: 'api_id' })
  api_id: number;
} 