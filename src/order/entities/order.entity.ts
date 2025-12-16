import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  AfterLoad,
} from "typeorm";
import { Customer } from "../../customer/entities/customer.entity";
import { OrderCustomPrompt } from "./order-custom-prompt.entity";
import { ApiProperty } from "@nestjs/swagger";
import { DataSourceEntity } from "../../data-source/entities/data-source.entity";
import { Review } from "../../review/entities/review.entity";

@Entity("Orders")
export class Order {
  @ApiProperty({
    description: "订单ID（数据库自增主键）",
    example: 1,
    readOnly: true,
  })
  @PrimaryGeneratedColumn()
  ID: number;

  @ApiProperty({
    description: "订单唯一标识",
    example: "ORD-12345-ABCDE",
    required: true,
  })
  // 虚拟字段，不映射到数据库列
  orderId: string;

  @ApiProperty({
    description: "用户ID",
    example: "USR-12345",
    required: true,
  })
  @Column({ name: "Customer_ID" })
  userId: number;

  @ApiProperty({
    description: "订单编码",
    example: "C123456",
    required: true,
  })
  @Column({ name: "Order_Code" })
  orderCode: string;

  @ApiProperty({
    description: "订单时间",
    example: "2023-01-01T08:00:00Z",
    type: Date,
    required: true,
  })
  @Column({ name: "Order_Time", type: "datetime" })
  orderTime: Date;

  @Column({ name: "Order_Type", nullable: true })
  orderType: string;

  @Column({ name: "Check_Group_ID", nullable: true })
  checkGroupId: string;

  @Column({ name: "Check_Group_Name", nullable: true })
  checkGroupName: string;

  @Column({ name: "pkg_name", nullable: true })
  pkgName: string;

  @Column({ name: "hospital_id", type: "int", nullable: true })
  hospitalId: number;

  @Column({ name: "system_id", type: "int", nullable: true })
  systemId: number;

  @Column({ name: "api_id", type: "int", nullable: true })
  apiId: number;

  @Column({
    name: "Cost",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  cost: number;

  @Column({
    name: "Charge",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  charge: number;

  @Column({
    name: "IsVip",
    type: "tinyint",
    default: 1,
    nullable: true,
    comment: "是否VIP",
  })
  isVip: number;

  @Column({
    name: "bizType",
    type: "varchar",
    length: 100,
    comment: "体检类型",
  })
  bizType: string;

  @Column({
    name: "subBizType",
    type: "varchar",
    length: 100,
    comment: "体检类别",
  })
  subBizType: string;

  // 虚拟列，不映射到数据库字段，用于存储查询结果
  diagnosisNames?: string;

  // 虚拟列，存储数据来源名称
  data_source_name?: string;

  // 虚拟列，存储诊断摘要数组
  summaries?: Array<{
    summaryId: number;
    diagnosisName: string;
  }>;

  @ManyToOne(() => Customer, (customer) => customer.orders)
  @JoinColumn({ name: "Customer_ID", referencedColumnName: "ID" })
  customer: Customer;

  @ApiProperty({
    description: "评审信息列表",
    type: [Review],
  })
  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: "api_id" })
  dataSource: DataSourceEntity;

  @OneToMany(() => OrderCustomPrompt, (customPrompt) => customPrompt.order)
  customPrompts: OrderCustomPrompt[];

  /**
   * 加载实体后，同步ID到orderId
   */
  @AfterLoad()
  updateOrderIdAfterLoad() {
    if (this.ID) {
      this.orderId = this.ID.toString();
    }
  }
}
