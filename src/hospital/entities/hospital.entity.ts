import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { HospitalSystemApi } from './hospital-system-api.entity';

@Entity('Hospital')
export class Hospital {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  address: string;

  @Column({ name: 'contact_person', nullable: true })
  contactPerson: string;

  @Column({ name: 'contact_phone', nullable: true })
  contactPhone: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => HospitalSystemApi, api => api.hospital)
  apis: HospitalSystemApi[];
} 