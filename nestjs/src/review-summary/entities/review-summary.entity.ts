import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'Review_Summary' })
export class ReviewSummaryEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ReviewID: number;

  @Column()
  SummaryID: string;
}
