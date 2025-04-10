import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { HospitalSystemApi } from './hospital-system-api.entity';

@Entity('Hospital_System')
export class HospitalSystem {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ name: 'system_type', nullable: true })
  systemType: string;

  @Column({ name: 'contact_person', nullable: true })
  contactPerson: string;

  @Column({ name: 'contact_phone', nullable: true })
  contactPhone: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => HospitalSystemApi, api => api.system)
  apis: HospitalSystemApi[];
} 