import { MigrationInterface, QueryRunner, Table } from 'typeorm';

/**
 * 创建AI智能体配置表
 */
export class CreateAiAgentConfigTable1736400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'ai_agent_configs',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'aiAgentId',
            type: 'int',
            comment: 'AI智能体ID',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '200',
            comment: '配置名称',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
            comment: '配置描述',
          },
          {
            name: 'requiredFields',
            type: 'text',
            isNullable: true,
            comment: '必选字段列表，以逗号分隔',
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
            comment: '是否启用',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
        indices: [
          {
            name: 'idx_aiAgentId',
            columnNames: ['aiAgentId'],
          },
          {
            name: 'idx_isActive',
            columnNames: ['isActive'],
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('ai_agent_configs');
  }
}

