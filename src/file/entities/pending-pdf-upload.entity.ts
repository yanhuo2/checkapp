import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum PendingPdfStatus {
  PENDING = "pending",
  SUCCESS = "success",
  FAILED = "failed",
  EXPIRED = "expired",
}

/**
 * 待处理PDF上传记录表
 * 用于处理订单同步时间差导致的PDF无法立即匹配问题
 */
@Entity("pending_pdf_upload")
@Index(["orderCode", "customerName"])
@Index(["status", "uploadTime"])
@Index(["createdAt"])
export class PendingPdfUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255, comment: "原始文件名" })
  filename: string;

  @Column({ type: "varchar", length: 500, comment: "临时存储路径" })
  filePath: string;

  @Column({ type: "varchar", length: 64, comment: "文件hash值" })
  @Index()
  fileHash: string;

  @Column({ type: "varchar", length: 100, comment: "客户姓名" })
  customerName: string;

  @Column({ type: "varchar", length: 50, comment: "订单号" })
  orderCode: string;

  @Column({ type: "datetime", comment: "上传时间" })
  uploadTime: Date;

  @Column({
    type: "enum",
    enum: PendingPdfStatus,
    default: PendingPdfStatus.PENDING,
    comment:
      "处理状态: pending-待处理, success-成功, failed-失败, expired-过期",
  })
  status: PendingPdfStatus;

  @Column({ type: "text", nullable: true, comment: "错误信息" })
  errorMessage: string;

  @Column({ type: "int", default: 0, comment: "重试次数" })
  retryCount: number;

  @Column({ type: "datetime", nullable: true, comment: "处理时间" })
  processedTime: Date;

  @CreateDateColumn({ type: "datetime", comment: "创建时间" })
  createdAt: Date;

  @UpdateDateColumn({ type: "datetime", comment: "更新时间" })
  updatedAt: Date;
}
