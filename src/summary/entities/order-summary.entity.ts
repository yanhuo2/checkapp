import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";
@Entity("Order_Summary")
export class OrderSummary {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "OrderID" })
  orderId: number;

  @Column({ name: "SummaryID" })
  summaryId: number;

  @Column({ name: "hospital_id" })
  hospitalId: number;

  @Column({ name: "system_id" })
  systemId: number;

  @Column({ name: "api_id" })
  apiId: number;
}
