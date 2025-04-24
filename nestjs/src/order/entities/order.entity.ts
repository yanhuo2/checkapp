import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { OrderCustomPrompt } from './order-custom-prompt.entity';
import { ApiProperty } from '@nestjs/swagger';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Orders')
export class Order {
  @ApiProperty({
    description: '订单ID（数据库自增主键）',
    example: 1,
    readOnly: true
  })
  @PrimaryGeneratedColumn()
  ID: number;

  @ApiProperty({
    description: '订单唯一标识',
    example: 'ORD-12345-ABCDE',
    required: true
  })
  @Column({ unique: true, name: 'OrderID' })
  orderId: string;

  @ApiProperty({
    description: '用户ID',
    example: 'USR-12345',
    required: true
  })
  @Column({ name: 'UserID' })
  userId: string;

  @ApiProperty({
    description: '订单编码',
    example: 'C123456',
    required: true
  })
  @Column({ name: 'Order_Code' })
  orderCode: string;

  @ApiProperty({
    description: '订单时间',
    example: '2023-01-01T08:00:00Z',
    type: Date,
    required: true
  })
  @Column({ name: 'Order_Time', type: 'datetime' })
  orderTime: Date;

<<<<<<< HEAD
  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;
  
=======
  @ApiProperty({
    description: '客户信息',
    type: () => Customer
  })
  @Column({ name: 'data_source', type: 'int', nullable: true })
  dataSourceId: number;

>>>>>>> origin/master
  // 虚拟列，不映射到数据库字段，用于存储查询结果
  diagnosisNames?: string;

  // 虚拟列，存储数据来源名称
  data_source_name?: string;

  @ManyToOne(() => Customer, (customer) => customer.orders)
  @JoinColumn({ name: 'UserID', referencedColumnName: 'customerId' })
  customer: Customer;

  @ApiProperty({
    description: '评审信息列表',
    type: [Review]
  })
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  dataSource: DataSourceEntity;

<<<<<<< HEAD
  @OneToMany(() => OrderCustomPrompt, customPrompt => customPrompt.order)
=======
  @OneToMany(() => Review, (review) => review.order)
  reviews: Review[];

  @ApiProperty({
    description: '自定义提示词列表',
    type: [OrderCustomPrompt],
  })
  @OneToMany(() => OrderCustomPrompt, (customPrompt) => customPrompt.order)
>>>>>>> origin/master
  customPrompts: OrderCustomPrompt[];
}
