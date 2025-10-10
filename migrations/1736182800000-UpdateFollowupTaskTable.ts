import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateFollowupTaskTable1736182800000 implements MigrationInterface {
    name = 'UpdateFollowupTaskTable1736182800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 检查并删除沟通时间字段（如果存在）
        const table = await queryRunner.getTable('Followup_Task');
        const communicationTimeColumn = table?.columns.find(column => column.name === 'communication_time');
        if (communicationTimeColumn) {
            await queryRunner.query(`ALTER TABLE \`Followup_Task\` DROP COLUMN \`communication_time\``);
        }
        
        // 检查并添加预期完成时长字段（如果不存在）
        const expectedDurationColumn = table?.columns.find(column => column.name === 'expected_duration');
        if (!expectedDurationColumn) {
            await queryRunner.query(`ALTER TABLE \`Followup_Task\` ADD \`expected_duration\` int NULL COMMENT '预期完成时长（分钟）' AFTER \`priority\``);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 删除预期完成时长字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` DROP COLUMN \`expected_duration\``);
        
        // 恢复沟通时间字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` ADD \`communication_time\` datetime NULL COMMENT '沟通时间' AFTER \`priority\``);
    }
}
