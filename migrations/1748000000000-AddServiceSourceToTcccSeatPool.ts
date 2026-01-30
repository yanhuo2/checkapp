import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

/**
 * 为TCCC座席池表添加服务来源字段
 * 支持区分普通服务和AI服务的座席配置
 */
export class AddServiceSourceToTcccSeatPool1748000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "TCCC_Seat_Pool",
      new TableColumn({
        name: "service_source",
        type: "varchar",
        length: "20",
        default: "'normal'",
        comment: "服务来源：normal-普通服务，ai-AI服务",
      })
    );

    // 为字段添加索引，提高查询性能
    await queryRunner.query(`
      CREATE INDEX idx_TCCC_Seat_Pool_service_source ON TCCC_Seat_Pool(service_source)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_TCCC_Seat_Pool_service_source
    `);
    
    // 删除字段
    await queryRunner.dropColumn("TCCC_Seat_Pool", "service_source");
  }
}
