import { MigrationInterface, QueryRunner, Table } from "typeorm";

/**
 * 删除转诊单号序列表
 * 转诊单号生成已改为从现有转诊记录中查询最大值，不再需要独立的序列表
 */
export class RemoveReferralSequenceTable1745000000002
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("referral_sequence");
    if (table) {
      await queryRunner.dropTable("referral_sequence");
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "referral_sequence",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
            comment: "主键ID",
          },
          {
            name: "current_prefix",
            type: "varchar",
            length: "10",
            default: "'A'",
            comment: "当前前缀（A-Z, AA-ZZ等）",
          },
          {
            name: "current_number",
            type: "int",
            default: 0,
            comment: "当前序号（0-999999）",
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            comment: "创建时间",
          },
          {
            name: "updated_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
            comment: "更新时间",
          },
        ],
        indices: [
          {
            name: "idx_prefix_number",
            columnNames: ["current_prefix", "current_number"],
          },
        ],
        engine: "InnoDB",
      }),
      true
    );
  }
}
