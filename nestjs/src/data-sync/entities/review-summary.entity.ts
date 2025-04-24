import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ReviewEntity } from './review.entity';
import { SummaryEntity } from './summary.entity';

@Entity('Review_Summary')
export class ReviewSummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'ReviewID' })
  reviewId: string;

  @Column({ name: 'SummaryID' })
  summaryId: string;

  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;

  @ManyToOne(() => ReviewEntity)
  @JoinColumn({ name: 'ReviewID', referencedColumnName: 'reviewId' })
  review: ReviewEntity;

  @ManyToOne(() => SummaryEntity)
  @JoinColumn({ name: 'SummaryID', referencedColumnName: 'summaryId' })
  summary: SummaryEntity;
}
