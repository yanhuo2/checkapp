import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('Summary')
export class SummaryEntity {
  @PrimaryColumn()
  summaryID: string;

  @Column()
  diagnosisCode: string;

  @Column()
  diagnosisName: string;

  @Column()
  summaryAdvise: string;

  @Column()
  consultAdvise: string;
}
