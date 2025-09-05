import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Summary')
export class SummaryEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'diagnosisCode', nullable: true })
  diagnosisCode: string;

  @Column({ name: 'diagnosisName', nullable: true })
  diagnosisName: string;

  @Column({ name: 'summaryAdvise', type: 'longtext', nullable: true })
  summaryAdvise: string;

  @Column({ name: 'consultAdvise', type: 'longtext', nullable: true })
  consultAdvise: string;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;
  
  @CreateDateColumn({ name: 'create_time', type: 'datetime' })
  createTime: Date;
  
  @Column({ name: 'sort', type: 'int', default: 0, comment: '排序字段，用于阳性指标显示顺序' })
  sort: number;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;
} 
