import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";

export class CreatePendingPdfUploadTable1736045000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "pending_pdf_upload",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "filename",
            type: "varchar",
            length: "255",
            comment: "原始文件名",
          },
          {
            name: "filePath",
            type: "varchar",
            length: "500",
            comment: "临时存储路径",
          },
          {
            name: "fileHash",
            type: "varchar",
            length: "64",
            comment: "文件hash值",
          },
          {
            name: "customerName",
            type: "varchar",
            length: "100",
            comment: "客户姓名",
          },
          {
            name: "orderCode",
            type: "varchar",
            length: "50",
            comment: "订单号",
          },
          {
            name: "uploadTime",
            type: "datetime",
            comment: "上传时间",
          },
          {
            name: "status",
            type: "enum",
            enum: ["pending", "success", "failed", "expired"],
            default: "'pending'",
            comment:
              "处理状态: pending-待处理, success-成功, failed-失败, expired-过期",
          },
          {
            name: "errorMessage",
            type: "text",
            isNullable: true,
            comment: "错误信息",
          },
          {
            name: "retryCount",
            type: "int",
            default: 0,
            comment: "重试次数",
          },
          {
            name: "processedTime",
            type: "datetime",
            isNullable: true,
            comment: "处理时间",
          },
          {
            name: "createdAt",
            type: "datetime",
            default: "CURRENT_TIMESTAMP",
            comment: "创建时间",
          },
          {
            name: "updatedAt",
            type: "datetime",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
            comment: "更新时间",
          },
        ],
      }),
      true
    );

    // 创建索引
    await queryRunner.createIndex(
      "pending_pdf_upload",
      new TableIndex({
        name: "IDX_pending_pdf_fileHash",
        columnNames: ["fileHash"],
      })
    );

    await queryRunner.createIndex(
      "pending_pdf_upload",
      new TableIndex({
        name: "IDX_pending_pdf_order_customer",
        columnNames: ["orderCode", "customerName"],
      })
    );

    await queryRunner.createIndex(
      "pending_pdf_upload",
      new TableIndex({
        name: "IDX_pending_pdf_status_upload",
        columnNames: ["status", "uploadTime"],
      })
    );

    await queryRunner.createIndex(
      "pending_pdf_upload",
      new TableIndex({
        name: "IDX_pending_pdf_created",
        columnNames: ["createdAt"],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("pending_pdf_upload");
  }
}
