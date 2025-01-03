import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'Review_Summary' })
export class ReviewSummary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ReviewID: number;

  @Column()
  SummaryID: string;
}
