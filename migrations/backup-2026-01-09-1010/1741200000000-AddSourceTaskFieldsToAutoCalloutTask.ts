import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

/**
 * 添加来源任务字段到自动外呼任务表
 * 用于记录从其他任务导入的信息
 */
export class AddSourceTaskFieldsToAutoCalloutTask1741200000000 implements MigrationInterface {
  name = 'AddSourceTaskFieldsToAutoCalloutTask1741200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 添加source_task_ids字段
    await queryRunner.addColumn(
      'Auto_Callout_Tasks',
      new TableColumn({
        name: 'source_task_ids',
        type: 'text',
        isNullable: true,
        comment: '基于哪些任务进行重播（JSON数组）',
      }),
    );

    // 添加import_source字段
    await queryRunner.addColumn(
      'Auto_Callout_Tasks',
      new TableColumn({
        name: 'import_source',
        type: 'varchar',
        length: '50',
        default: "'excel'",
        isNullable: false,
        comment: '导入来源：excel/task',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除添加的字段
    await queryRunner.dropColumn('Auto_Callout_Tasks', 'source_task_ids');
    await queryRunner.dropColumn('Auto_Callout_Tasks', 'import_source');
  }
}

