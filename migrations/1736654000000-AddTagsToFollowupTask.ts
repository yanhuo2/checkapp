import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

/**
 * 为随访任务表添加标签字段
 * 使用JSON类型存储标签数组，支持灵活的标签管理
 */
export class AddTagsToFollowupTask1736654000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "Followup_Task",
      new TableColumn({
        name: "tags",
        type: "json",
        isNullable: true,
        comment: '任务标签数组，JSON格式存储，例如: ["重要", "紧急", "VIP"]',
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("Followup_Task", "tags");
  }
}
