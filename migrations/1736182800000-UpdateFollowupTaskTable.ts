import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateFollowupTaskTable1736182800000 implements MigrationInterface {
    name = 'UpdateFollowupTaskTable1736182800000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 删除沟通时间字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` DROP COLUMN \`communication_time\``);
        
        // 添加预期完成时长字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` ADD \`expected_duration\` int NULL COMMENT '预期完成时长（分钟）' AFTER \`priority\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 删除预期完成时长字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` DROP COLUMN \`expected_duration\``);
        
        // 恢复沟通时间字段
        await queryRunner.query(`ALTER TABLE \`Followup_Task\` ADD \`communication_time\` datetime NULL COMMENT '沟通时间' AFTER \`priority\``);
    }
}
