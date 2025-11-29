import { MigrationInterface, QueryRunner } from "typeorm";

export class addOrderIdToReferralReasonAnalysis1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE referral_reason_analysis
      ADD COLUMN order_id INT NULL AFTER referral_id;
    `);
    await queryRunner.query(`
      CREATE INDEX idx_referral_reason_order_id
      ON referral_reason_analysis (order_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX idx_referral_reason_order_id ON referral_reason_analysis;
    `);
    await queryRunner.query(`
      ALTER TABLE referral_reason_analysis
      DROP COLUMN order_id;
    `);
  }
}