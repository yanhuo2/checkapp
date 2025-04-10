import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Hospital } from '../../../src/hospital/entities/hospital.entity';
import { HospitalSystem } from '../../../src/hospital/entities/hospital-system.entity';
import { HospitalSystemApi } from '../../../src/hospital/entities/hospital-system-api.entity';

@Entity('Customer')
export class CustomerEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'customer_id', unique: true })
  customer_id: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  gender: string;

  @Column({ nullable: true })
  birthday: Date;

  @Column({ nullable: true })
  status: number;
  
  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospital_id: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  system_id: number;
  
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'hospital_id' })
  hospital: Hospital;
  
  @ManyToOne(() => HospitalSystem)
  @JoinColumn({ name: 'system_id' })
  system: HospitalSystem;
  
  @ManyToOne(() => HospitalSystemApi)
  @JoinColumn({ name: 'api_id' })
  apiSource: HospitalSystemApi;
} 