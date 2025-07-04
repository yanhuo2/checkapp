import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn, BeforeInsert, BeforeUpdate, AfterLoad } from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';
import { OrderReviewEntity } from './order-review.entity';
import { OrderSummaryEntity } from './order-summary.entity';

@Entity('Orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  /**
   * 订单ID，与主键ID保持一致，用于兼容旧代码
   * 这是一个虚拟字段，数据库中不存在OrderID列
   */
  orderId: string;

  @Column({ name: 'Customer_ID' })
  customerId: number;

  @Column({ name: 'Order_Code' })
  orderCode: string;

  @Column({ name: 'Order_Time', type: 'datetime' })
  orderTime: Date;

  @Column({ name: 'Order_Type', nullable: true })
  orderType: string;
  
  @Column({ name: 'Check_Group_ID', nullable: true })
  checkGroupId: string;
  
  @Column({ name: 'Check_Group_Name', nullable: true })
  checkGroupName: string;
  
  @Column({ name: 'pkg_id', nullable: true })
  pkgId: string;

  @Column({ name: 'pkg_name', nullable: true })
  pkgName: string;

  @Column({ name: 'api_id', type: 'int', nullable: true })
  apiId: number;

  @Column({ name: 'hospital_id', type: 'int', nullable: false, default: 1 })
  hospitalId: number;
  
  @Column({ name: 'system_id', type: 'int', nullable: false, default: 1 })
  systemId: number;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'api_id' })
  apiSource: DataSourceEntity;

  @OneToMany(() => OrderReviewEntity, orderReview => orderReview.order)
  orderReviews: OrderReviewEntity[];

  @OneToMany(() => OrderSummaryEntity, orderSummary => orderSummary.order)
  orderSummaries: OrderSummaryEntity[];
  
  /**
   * 加载实体后，同步ID到orderId
   */
  @AfterLoad()
  updateOrderIdAfterLoad() {
    if (this.ID) {
      this.orderId = this.ID.toString();
    }
  }
  
  /**
   * 在插入和更新前同步ID到orderId
   */
  @BeforeInsert()
  @BeforeUpdate()
  updateOrderId() {
    if (this.ID) {
      this.orderId = this.ID.toString();
    }
  }
} 
