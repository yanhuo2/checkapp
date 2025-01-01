import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderID: string;

  @Column()
  userId: string;

  @Column()
  orderCode: string;

  @Column()
  orderTime: Date;

  @ManyToOne(() => Customer, customer => customer.orders)
  @JoinColumn({ name: 'userId', referencedColumnName: 'customer_id' })
  customer: Customer;

  @OneToMany(() => Advice, advice => advice.orderID)
  advices: Advice[];
}
