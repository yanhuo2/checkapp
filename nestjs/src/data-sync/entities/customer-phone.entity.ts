import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CustomerEntity } from './customer.entity';

@Entity('Customer_Phone')
export class CustomerPhoneEntity {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'Customer_ID' })
  customerId: number;
  
  @Column({ name: 'Phone', nullable: true })
  phone: string;
  
  @ManyToOne(() => CustomerEntity, customer => customer.phones)
  @JoinColumn({ name: 'Customer_ID' })
  customer: CustomerEntity;
} 