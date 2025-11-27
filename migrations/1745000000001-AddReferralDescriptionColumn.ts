import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

/**
 * 为转诊记录表新增转诊描述字段
 */
export class AddReferralDescriptionColumn1745000000001
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("referral_records");
    if (!table?.findColumnByName("referral_description")) {
      await queryRunner.addColumn(
        "referral_records",
        new TableColumn({
          name: "referral_description",
          type: "text",
          isNullable: true,
          comment: "转诊描述，记录人工填写的转诊详情",
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("referral_records");
    if (table?.findColumnByName("referral_description")) {
      await queryRunner.dropColumn("referral_records", "referral_description");
    }
  }
}
