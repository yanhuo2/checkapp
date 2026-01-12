import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { OrderEntity } from "./order.entity";
import { ReviewEntity } from "./review.entity";
import { DataSourceEntity } from "../../data-source/entities/data-source.entity";
import { Exam } from "src/exam/entities/exam.entity";

@Entity("Order_Review")
export class OrderReviewEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: "OrderID" })
  orderId: number;

  @Column({ name: "ReviewID" })
  reviewId: number;

  @Column({ name: "api_id", type: "int", nullable: true })
  apiId: number;

  @Column({ name: "hospital_id", type: "int", nullable: false, default: 1 })
  hospitalId: number;

  @Column({ name: "system_id", type: "int", nullable: false, default: 1 })
  systemId: number;

  @ManyToOne(() => OrderEntity)
  @JoinColumn({ name: "OrderID", referencedColumnName: "ID" })
  order: OrderEntity;

  @ManyToOne(() => ReviewEntity, (review) => review.orderReviews)
  @JoinColumn({ name: "ReviewID", referencedColumnName: "ID" })
  review: ReviewEntity;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: "api_id" })
  apiSource: DataSourceEntity;
}
