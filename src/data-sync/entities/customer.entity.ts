import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CustomerPhoneEntity } from './customer-phone.entity';

@Entity('Customer')
export class CustomerEntity {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'Customer_Number', unique: true, type: 'varchar', length: 50 })
  customerNumber: string;

  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'gender', type: 'varchar', length: 10 })
  gender: string;

  @Column({ name: 'birthday', nullable: true, type: 'date' })
  birthday: Date;

  @Column({ name: 'status', nullable: true, default: 0, type: 'int' })
  status: number;

  @Column({ name: 'remark', nullable: true, type: 'varchar', length: "255" })
  remark: string;
  
  @OneToMany(() => CustomerPhoneEntity, customerPhone => customerPhone.customer)
  phones: CustomerPhoneEntity[];
} 
