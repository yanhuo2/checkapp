import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateAutoCalloutTaskTable1738500000000 implements MigrationInterface {
  name = 'CreateAutoCalloutTaskTable1738500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'auto_callout_tasks',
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
            comment: '腾讯云返回的任务ID',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '200',
            isNullable: false,
            comment: '任务名称',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
            comment: '任务描述',
          },
          {
            name: 'call_count',
            type: 'int',
            isNullable: false,
            comment: '拨打数量（被叫号码数）',
          },
          {
            name: 'ai_agent_id',
            type: 'int',
            isNullable: true,
            comment: 'AI智能体ID',
          },
          {
            name: 'ivr_id',
            type: 'int',
            isNullable: true,
            comment: 'IVR ID',
          },
          {
            name: 'callees',
            type: 'text',
            isNullable: false,
            comment: '被叫号码列表（JSON数组）',
          },
          {
            name: 'callers',
            type: 'text',
            isNullable: false,
            comment: '主叫号码列表（JSON数组）',
          },
          {
            name: 'not_before',
            type: 'bigint',
            isNullable: false,
            comment: '任务起始时间戳',
          },
          {
            name: 'not_after',
            type: 'bigint',
            isNullable: true,
            comment: '任务停止时间戳',
          },
          {
            name: 'tries',
            type: 'int',
            default: 1,
            isNullable: false,
            comment: '最大尝试次数',
          },
          {
            name: 'variables',
            type: 'text',
            isNullable: true,
            comment: '自定义变量（JSON）',
          },
          {
            name: 'uui',
            type: 'text',
            isNullable: true,
            comment: '用户自定义数据',
          },
          {
            name: 'callee_attributes',
            type: 'text',
            isNullable: true,
            comment: '被叫属性（JSON）',
          },
          {
            name: 'available_time',
            type: 'text',
            isNullable: true,
            comment: '可用时间段（JSON）',
          },
          {
            name: 'request_params',
            type: 'text',
            isNullable: true,
            comment: '完整的请求参数（JSON）',
          },
          {
            name: 'response_params',
            type: 'text',
            isNullable: true,
            comment: '完整的响应参数（JSON）',
          },
          {
            name: 'request_id',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '请求ID',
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
    await queryRunner.query(`CREATE INDEX idx_task_id ON auto_callout_tasks (task_id)`);
    await queryRunner.query(`CREATE INDEX idx_ai_agent_id ON auto_callout_tasks (ai_agent_id)`);
    await queryRunner.query(`CREATE INDEX idx_name ON auto_callout_tasks (name)`);
    await queryRunner.query(`CREATE INDEX idx_created_at ON auto_callout_tasks (created_at)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('auto_callout_tasks');
  }
}

