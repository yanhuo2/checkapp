import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateHealthPlansTable1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建健康管理方案表
    await queryRunner.createTable(
      new Table({
        name: 'health_plans',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'customer_id',
            type: 'int',
            comment: '客户ID',
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['cardiovascular', 'cancer', 'metabolism', 'musculoskeletal', 'menopause'],
            comment: '方案类型',
          },
          {
            name: 'title',
            type: 'text',
            comment: '方案标题',
          },
          {
            name: 'content',
            type: 'longtext',
            comment: '方案内容',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'pending_review', 'approved', 'rejected'],
            default: "'draft'",
            comment: '方案状态',
          },
          {
            name: 'version',
            type: 'int',
            default: 1,
            comment: '版本号',
          },
          {
            name: 'remark',
            type: 'text',
            isNullable: true,
            comment: '备注',
          },
          {
            name: 'created_by',
            type: 'varchar',
            length: '100',
            comment: '创建人',
          },
          {
            name: 'updated_by',
            type: 'varchar',
            length: '100',
            comment: '更新人',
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
            default: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true
    );

    // 创建索引
    await queryRunner.createIndex(
      'health_plans',
      new TableIndex({
        name: 'idx_health_plans_customer_id',
        columnNames: ['customer_id'],
      })
    );

    await queryRunner.createIndex(
      'health_plans',
      new TableIndex({
        name: 'idx_health_plans_type',
        columnNames: ['type'],
      })
    );

    await queryRunner.createIndex(
      'health_plans',
      new TableIndex({
        name: 'idx_health_plans_status',
        columnNames: ['status'],
      })
    );

    await queryRunner.createIndex(
      'health_plans',
      new TableIndex({
        name: 'idx_health_plans_created_at',
        columnNames: ['created_at'],
      })
    );

    // 创建外键约束
    await queryRunner.createForeignKey(
      'health_plans',
      new TableForeignKey({
        name: 'fk_health_plans_customer_id',
        columnNames: ['customer_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'customers',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除外键约束
    const table = await queryRunner.getTable('health_plans');
    const foreignKey = table.foreignKeys.find(fk => fk.name === 'fk_health_plans_customer_id');
    if (foreignKey) {
      await queryRunner.dropForeignKey('health_plans', foreignKey);
    }

    // 删除表
    await queryRunner.dropTable('health_plans');
  }
}
