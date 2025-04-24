import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Review } from '../../review/entities/review.entity';
import { Summary } from '../../summary/entities/summary.entity';

@Entity('Review_Summary')
export class ReviewSummary {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'ReviewID' })
  ReviewID: string;

  @Column({ name: 'SummaryID' })
  SummaryID: string;

  @ManyToOne(() => Review)
  @JoinColumn({ name: 'ReviewID', referencedColumnName: 'reviewId' })
  review: Review;

  @ManyToOne(() => Summary)
  @JoinColumn({ name: 'SummaryID', referencedColumnName: 'summaryId' })
  summary: Summary;
}
