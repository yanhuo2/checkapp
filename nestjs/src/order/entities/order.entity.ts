import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { Review } from '../../review/entities/review.entity';
import { OrderCustomPrompt } from './order-custom-prompt.entity';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Orders')
export class Order {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true, name: 'OrderID' })
  orderId: string;

  @Column({ name: 'UserID' })
  userId: string;

  @Column({ name: 'Order_Code' })
  orderCode: string;

  @Column({ name: 'Order_Time', type: 'datetime' })
  orderTime: Date;

  @Column({ name: 'data_source', type: 'int', nullable: true })
  dataSourceId: number;

  // 虚拟列，不映射到数据库字段，用于存储查询结果
  diagnosisNames?: string;

  // 虚拟列，存储数据来源名称
  data_source_name?: string;

  @ManyToOne(() => Customer, (customer) => customer.orders)
  @JoinColumn({ name: 'UserID', referencedColumnName: 'customerId' })
  customer: Customer;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'data_source' })
  dataSource: DataSourceEntity;

  @OneToMany(() => Review, (review) => review.order)
  reviews: Review[];

  @OneToMany(() => OrderCustomPrompt, (customPrompt) => customPrompt.order)
  customPrompts: OrderCustomPrompt[];
}
