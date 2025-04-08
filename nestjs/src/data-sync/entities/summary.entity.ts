import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Summary')
export class SummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'summaryID', unique: true })
  summaryID: string;

  @Column({ nullable: true })
  diagnosisCode: string;

  @Column({ nullable: true })
  diagnosisName: string;

  @Column({ nullable: true })
  summaryAdvise: string;

  @Column({ nullable: true })
  consultAdvise: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1, select: false })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1, select: false })
  system_id: number;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 