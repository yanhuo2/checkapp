import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

/**
 * 将转诊日期和期望就诊日期字段从 date 类型改为 datetime 类型
 * 以支持精确到时分秒的时间记录
 */
export class UpdateReferralDateFieldsToDatetime1744000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const referralTable = await queryRunner.getTable("referral_records");
    if (referralTable) {
      // 更新 referral_date 字段
      if (referralTable.findColumnByName("referral_date")) {
        await queryRunner.changeColumn(
          "referral_records",
          "referral_date",
          new TableColumn({
            name: "referral_date",
            type: "datetime",
            isNullable: true,
            comment: "转诊日期",
          })
        );
      }

      // 更新 expected_visit_date 字段
      if (referralTable.findColumnByName("expected_visit_date")) {
        await queryRunner.changeColumn(
          "referral_records",
          "expected_visit_date",
          new TableColumn({
            name: "expected_visit_date",
            type: "datetime",
            isNullable: true,
            comment: "期望就诊日期",
          })
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const referralTable = await queryRunner.getTable("referral_records");
    if (referralTable) {
      // 回滚 referral_date 字段
      if (referralTable.findColumnByName("referral_date")) {
        await queryRunner.changeColumn(
          "referral_records",
          "referral_date",
          new TableColumn({
            name: "referral_date",
            type: "date",
            isNullable: true,
            comment: "转诊日期",
          })
        );
      }

      // 回滚 expected_visit_date 字段
      if (referralTable.findColumnByName("expected_visit_date")) {
        await queryRunner.changeColumn(
          "referral_records",
          "expected_visit_date",
          new TableColumn({
            name: "expected_visit_date",
            type: "date",
            isNullable: true,
            comment: "期望就诊日期",
          })
        );
      }
    }
  }
}
