import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

/**
 * 创建TCCC座席ID池表
 */
export class CreateTcccSeatPoolTable1738828800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建座席池表
    await queryRunner.createTable(
      new Table({
        name: 'TCCC_Seat_Pool',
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
            name: 'seat_id',
            type: 'varchar',
            length: '100',
            isUnique: true,
            comment: 'TCCC座席ID（邮箱格式）',
          },
          {
            name: 'seat_name',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '座席名称（便于识别）',
          },
          {
            name: 'is_active',
            type: 'tinyint',
            default: 1,
            comment: '是否启用：1-启用 0-禁用',
          },
          {
            name: 'is_occupied',
            type: 'tinyint',
            default: 0,
            comment: '是否被占用：1-占用中 0-空闲',
          },
          {
            name: 'occupied_by_user_id',
            type: 'int',
            isNullable: true,
            comment: '当前占用该座席的用户ID',
          },
          {
            name: 'occupied_at',
            type: 'datetime',
            isNullable: true,
            comment: '占用时间',
          },
          {
            name: 'released_at',
            type: 'datetime',
            isNullable: true,
            comment: '释放时间',
          },
          {
            name: 'last_used_at',
            type: 'datetime',
            isNullable: true,
            comment: '最后使用时间',
          },
          {
            name: 'usage_count',
            type: 'int',
            default: 0,
            comment: '使用次数统计',
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
            comment: '备注信息',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updated_at',
            type: 'datetime',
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
      'TCCC_Seat_Pool',
      new TableIndex({
        name: 'IDX_TCCC_SEAT_POOL_SEAT_ID',
        columnNames: ['seat_id'],
      }),
    );

    await queryRunner.createIndex(
      'TCCC_Seat_Pool',
      new TableIndex({
        name: 'IDX_TCCC_SEAT_POOL_OCCUPIED_BY_USER_ID',
        columnNames: ['occupied_by_user_id'],
      }),
    );

    await queryRunner.createIndex(
      'TCCC_Seat_Pool',
      new TableIndex({
        name: 'IDX_TCCC_SEAT_POOL_IS_OCCUPIED',
        columnNames: ['is_occupied', 'is_active'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('TCCC_Seat_Pool');
  }
}

