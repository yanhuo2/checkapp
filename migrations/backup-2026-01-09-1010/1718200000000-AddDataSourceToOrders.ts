import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDataSourceToOrders1718200000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE Orders ADD COLUMN data_source VARCHAR(50) DEFAULT '-'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE Orders DROP COLUMN data_source`);
  }
}

