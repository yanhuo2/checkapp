import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ReviewEntity } from './review.entity';
import { SummaryEntity } from './summary.entity';

@Entity('Review_Summary')
export class ReviewSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  ReviewID: string;

  @Column()
  SummaryID: string;

  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;

  @ManyToOne(() => ReviewEntity)
  @JoinColumn({ name: 'ReviewID' })
  review: ReviewEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID' })
  summary: SummaryEntity;
} 