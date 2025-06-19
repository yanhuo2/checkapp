import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('Order_Custom_Prompt')
export class OrderCustomPrompt {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Order_ID', type: 'int' })
  orderId: number;

  @Column({ name: 'Custom_Prompt', type: 'text' })
  customPrompt: string;

  @Column({
    name: 'Created_At',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'Updated_At',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'Order_ID', referencedColumnName: 'ID' })
  order: Order;
}
