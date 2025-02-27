import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('Customer')
export class CustomerEntity {
  @PrimaryColumn()
  customer_id: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  gender: string;

  @Column({ type: 'date', nullable: true })
  birthday: Date;
} 