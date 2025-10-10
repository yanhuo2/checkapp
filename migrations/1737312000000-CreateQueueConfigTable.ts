import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateQueueConfigTable1737312000000 implements MigrationInterface {
    name = 'CreateQueueConfigTable1737312000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 检查表是否存在
        const table = await queryRunner.getTable('Queue_Config');
        
        if (!table) {
            await queryRunner.query(`
                CREATE TABLE \`Queue_Config\` (
                    \`ID\` int NOT NULL AUTO_INCREMENT,
                    \`queue_name\` varchar(100) NOT NULL COMMENT '队列名称，对应QUEUE_NAMES中的值',
                    \`job_type\` varchar(100) NOT NULL COMMENT '任务类型，对应JOB_TYPES中的值',
                    \`is_enabled\` tinyint NOT NULL DEFAULT 1 COMMENT '是否启用：1-启用，0-禁用',
                    \`description\` varchar(500) NULL COMMENT '配置描述',
                    \`category\` varchar(50) NULL COMMENT '分类：order_sync-订单同步，health_record-健康记录，followup_task-随访任务等',
                    \`created_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                    \`updated_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                    PRIMARY KEY (\`ID\`),
                    UNIQUE INDEX \`IDX_QUEUE_CONFIG_QUEUE_JOB\` (\`queue_name\`, \`job_type\`),
                    INDEX \`IDX_QUEUE_CONFIG_CATEGORY\` (\`category\`),
                    INDEX \`IDX_QUEUE_CONFIG_IS_ENABLED\` (\`is_enabled\`)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            `);

            // 插入默认配置数据
            await queryRunner.query(`
                INSERT INTO \`Queue_Config\` (\`queue_name\`, \`job_type\`, \`is_enabled\`, \`description\`, \`category\`) VALUES
                ('order-sync', 'process-batch-order-sync', 1, '订单数据同步任务', 'order_sync'),
                ('health-record-processing', 'process-order-health-record', 1, '订单健康记录处理任务', 'health_record'),
                ('followup-task-generation', 'generate-followup-task', 1, '随访任务生成任务', 'followup_task'),
                ('recheck-followup-task', 'process-recheck-followup-task', 1, '随访复查任务处理', 'followup_task');
            `);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE \`Queue_Config\`;
        `);
    }
}
