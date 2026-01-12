import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

/**
 * 创建自动外呼任务详情表
 */
export class CreateAutoCalloutTaskDetailTable1740100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建详情表
    await queryRunner.createTable(
      new Table({
        name: 'Auto_Callout_Task_Details',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
            comment: '主键ID',
          },
          {
            name: 'task_id',
            type: 'int',
            isNullable: false,
            comment: '关联的任务ID',
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '50',
            isNullable: false,
            comment: '被叫号码',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '姓名',
          },
          {
            name: 'attributes',
            type: 'text',
            isNullable: true,
            comment: '其他属性（JSON格式）',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
            comment: '创建时间',
          },
        ],
      }),
      true,
    );

    // 创建索引
    await queryRunner.createIndex(
      'Auto_Callout_Task_Details',
      new TableIndex({
        name: 'IDX_task_id',
        columnNames: ['task_id'],
      }),
    );

    await queryRunner.createIndex(
      'Auto_Callout_Task_Details',
      new TableIndex({
        name: 'IDX_phone',
        columnNames: ['phone'],
      }),
    );

    // 创建外键
    await queryRunner.createForeignKey(
      'Auto_Callout_Task_Details',
      new TableForeignKey({
        columnNames: ['task_id'],
        referencedTableName: 'Auto_Callout_Tasks',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        name: 'FK_Auto_Callout_Task_Details_task_id',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除外键
    await queryRunner.dropForeignKey('Auto_Callout_Task_Details', 'FK_Auto_Callout_Task_Details_task_id');

    // 删除索引
    await queryRunner.dropIndex('Auto_Callout_Task_Details', 'IDX_phone');
    await queryRunner.dropIndex('Auto_Callout_Task_Details', 'IDX_task_id');

    // 删除表
    await queryRunner.dropTable('Auto_Callout_Task_Details');
  }
}

