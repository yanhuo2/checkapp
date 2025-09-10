import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("Order_Hash_Mapping")
export class OrderHashMapping {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "order_id" })
  orderId: number;

  @Column({ name: "api_order_id" })
  apiOrderId: string;

  @Column({ name: "order_code" })
  orderCode: string;

  @Column({ name: "data_hash" })
  dataHash: string;

  @Column({ name: "api_id" })
  apiId: number;

  @Column({ name: "hospital_id" })
  hospitalId: number;

  @Column({ name: "system_id" })
  systemId: number;

  @Column({ name: "last_sync_time", type: "datetime" })
  lastSyncTime: Date;

  @Column({ name: "created_at", type: "timestamp" })
  createdAt: Date;

  @Column({ name: "updated_at", type: "timestamp" })
  updatedAt: Date;

  @Column({ name: "completedDateTime", type: "timestamp", nullable: true })
  completedDateTime: Date;

  @Column({ name: "createDateTime", type: "timestamp", nullable: true })
  createDateTime: Date;
}
