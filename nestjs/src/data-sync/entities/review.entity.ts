import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';
import { OrderReviewEntity } from './order-review.entity';

@Entity('Review')
export class ReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'reviewId', unique: true })
  reviewId: string;

  @Column({ name: 'ReportName', nullable: true })
  reportName: string;

  @Column({ name: 'ReportURL', nullable: true })
  reportUrl: string;

  @Column({ name: 'Status', nullable: true })
  status: string;

  @Column({ name: 'version', nullable: true })
  version: string;

  @Column({ name: 'generateDateTime', type: 'datetime', nullable: true })
  generateDateTime: Date;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;
  
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;

  @OneToMany(() => OrderReviewEntity, orderReview => orderReview.review)
  orderReviews: OrderReviewEntity[];
} 
