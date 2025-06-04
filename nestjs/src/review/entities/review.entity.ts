import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ReviewSummary } from '../../review-summary/entities/review-summary.entity';

@Entity('Review')
export class Review {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'ReportURL', type: 'text' })
  reportUrl: string;

  @OneToMany(() => ReviewSummary, (reviewSummary) => reviewSummary.review)
  reviewSummaries: ReviewSummary[];
}
