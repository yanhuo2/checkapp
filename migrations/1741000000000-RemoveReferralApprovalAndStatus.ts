import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableIndex,
} from "typeorm";

/**
 * 删除转诊记录的审批和状态相关字段
 */
export class RemoveReferralApprovalAndStatus1741000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 删除 status 索引
    await queryRunner.dropIndex(
      "referral_records",
      "IDX_referral_records_status"
    );

    // 删除审批相关字段
    await queryRunner.dropColumn("referral_records", "approved_by");
    await queryRunner.dropColumn("referral_records", "approved_at");
    await queryRunner.dropColumn("referral_records", "approval_notes");

    // 删除状态字段
    await queryRunner.dropColumn("referral_records", "status");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 恢复状态字段
    await queryRunner.addColumn(
      "referral_records",
      new TableColumn({
        name: "status",
        type: "enum",
        enum: ["pending", "approved", "completed", "cancelled"],
        default: "'pending'",
        comment: "转诊单状态",
      })
    );

    // 恢复审批相关字段
    await queryRunner.addColumn(
      "referral_records",
      new TableColumn({
        name: "approved_by",
        type: "int",
        isNullable: true,
        comment: "审批人ID",
      })
    );

    await queryRunner.addColumn(
      "referral_records",
      new TableColumn({
        name: "approved_at",
        type: "timestamp",
        isNullable: true,
        comment: "审批时间",
      })
    );

    await queryRunner.addColumn(
      "referral_records",
      new TableColumn({
        name: "approval_notes",
        type: "text",
        isNullable: true,
        comment: "审批意见",
      })
    );

    // 恢复 status 索引
    await queryRunner.createIndex(
      "referral_records",
      new TableIndex({
        name: "IDX_referral_records_status",
        columnNames: ["status"],
      })
    );
  }
}
