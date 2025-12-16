import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * 为转诊原因分析表添加建议字段
 */
export class AddSuggestionToReferralReasonAnalysis1742000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE referral_reason_analysis
      ADD COLUMN suggestion TEXT NULL COMMENT '建议/提示文本，显示在转诊原因下方' AFTER health_indicator_value;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE referral_reason_analysis
      DROP COLUMN suggestion;
    `);
  }
}
