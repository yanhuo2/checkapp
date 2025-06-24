import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Hospital } from './hospital.entity';
import { HospitalSystem } from './hospital-system.entity';

@Entity('Hospital_System_Api')
export class HospitalSystemApi {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'hospital_id', nullable: true })
  hospitalId: number;

  @Column({ name: 'system_id', nullable: true })
  systemId: number;

  @Column({ nullable: true })
  tag: string;

  @Column()
  name: string;

  @Column({ name: 'api_tenant_id', nullable: true })
  apiTenantId: string;

  @Column({ name: 'api_tenant_url', nullable: true, type: 'text' })
  apiTenantUrl: string;

  @Column({ name: 'api_client_id', nullable: true })
  apiClientId: string;

  @Column({ name: 'api_client_secret', nullable: true })
  apiClientSecret: string;

  @Column({ name: 'article_url', nullable: true, type: 'text' })
  articleUrl: string;

  @Column({ name: 'is_enable', nullable: true })
  isEnable: number;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'hospital_id' })
  hospital: Hospital;

  @ManyToOne(() => HospitalSystem)
  @JoinColumn({ name: 'system_id' })
  system: HospitalSystem;
} 