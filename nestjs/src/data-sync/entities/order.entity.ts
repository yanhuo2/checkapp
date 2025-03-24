import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true })
  OrderID: string;

  @Column()
  UserID: string;

  @Column()
  Order_Code: string;

  @Column({ type: 'date' })
  Order_Time: Date;

  @Column({ name: 'data_source', default: '-' })
  data_source: string;
} 