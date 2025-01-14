import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Review')
export class ReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ type: 'integer' })
  OrderID: number;

  @Column({ unique: true })
  reviewId: string;

  @Column()
  ReportURL: string;
} 