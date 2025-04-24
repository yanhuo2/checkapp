import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CustomerPhoneEntity } from './customer-phone.entity';

@Entity('Customer')
export class CustomerEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Customer_Number', unique: true })
  customerNumber: string;

  @Column({ name: 'name' })
  name: string;

  @Column({ name: 'gender' })
  gender: string;

  @Column({ name: 'birthday', nullable: true })
  birthday: Date;

  @Column({ name: 'status', nullable: true, default: 0 })
  status: number;
  
  @OneToMany(() => CustomerPhoneEntity, customerPhone => customerPhone.customer)
  phones: CustomerPhoneEntity[];
} 
