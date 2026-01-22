import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 为Customer_Phone表添加label字段用于标识联系人关系
 * 例如：本人、儿子、女儿、配偶等
 */
export class AddLabelToCustomerPhone1739500000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 添加label字段
        await queryRunner.query(`
          ALTER TABLE Customer_Phone 
          ADD COLUMN label VARCHAR(50) DEFAULT NULL COMMENT '联系人关系标签，如：本人、儿子、女儿、配偶等'
        `);

    // 添加is_primary字段，标记主要联系号码
    await queryRunner.query(`
      ALTER TABLE Customer_Phone 
      ADD COLUMN is_primary TINYINT(1) DEFAULT 0 COMMENT '是否为主要联系号码'
    `);

    // 将现有的第一条记录设置为主要号码
    await queryRunner.query(`
      UPDATE Customer_Phone cp1
      SET is_primary = 1
      WHERE cp1.ID = (
        SELECT MIN(cp2.ID) 
        FROM Customer_Phone cp2 
        WHERE cp2.Customer_ID = cp1.Customer_ID
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 移除添加的字段
    await queryRunner.query(`
      ALTER TABLE Customer_Phone 
      DROP COLUMN label
    `);

    await queryRunner.query(`
      ALTER TABLE Customer_Phone 
      DROP COLUMN is_primary
    `);
  }
}

