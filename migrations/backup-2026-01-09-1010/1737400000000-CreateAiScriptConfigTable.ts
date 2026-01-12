import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateAiScriptConfigTable1737400000000 implements MigrationInterface {
  name = 'CreateAiScriptConfigTable1737400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'Ai_Script_Config',
        columns: [
          {
            name: 'id',
            type: 'bigint',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
            comment: '主键ID',
          },
          {
            name: 'config_type',
            type: 'varchar',
            length: '20',
            isNullable: false,
            comment: '配置类型：global=全局控制，followup_type=按随访类型控制',
          },
          {
            name: 'followup_type_id',
            type: 'int',
            isNullable: true,
            comment: '随访类型ID，当config_type=followup_type时使用',
          },
          {
            name: 'is_enabled',
            type: 'tinyint',
            width: 1,
            default: 0,
            isNullable: false,
            comment: '是否启用AI话术生成：0=禁用，1=启用',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建索引
    await queryRunner.createIndex(
      'Ai_Script_Config',
      new TableIndex({
        name: 'idx_config_type',
        columnNames: ['config_type'],
      }),
    );

    await queryRunner.createIndex(
      'Ai_Script_Config',
      new TableIndex({
        name: 'idx_followup_type_id',
        columnNames: ['followup_type_id'],
      }),
    );

    await queryRunner.createIndex(
      'Ai_Script_Config',
      new TableIndex({
        name: 'uk_config_type_followup_type',
        columnNames: ['config_type', 'followup_type_id'],
        isUnique: true,
      }),
    );

    // 创建外键约束
    await queryRunner.createForeignKey(
      'Ai_Script_Config',
      new TableForeignKey({
        columnNames: ['followup_type_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'Followup_Task_Dict',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('Ai_Script_Config');
  }
}
