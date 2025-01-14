import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ReviewEntity } from './review.entity';
import { SummaryEntity } from './summary.entity';

@Entity('Review_Summary')
export class ReviewSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ type: 'integer' })
  ReviewID: number;

  @Column()
  SummaryID: string;

  @ManyToOne(() => ReviewEntity)
  @JoinColumn({ name: 'ReviewID' })
  review: ReviewEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID' })
  summary: SummaryEntity;
} 