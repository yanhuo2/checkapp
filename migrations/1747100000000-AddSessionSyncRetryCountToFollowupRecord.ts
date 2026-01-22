import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddSessionSyncRetryCountToFollowupRecord1747100000000 implements MigrationInterface {
    name = 'AddSessionSyncRetryCountToFollowupRecord1747100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn('Followup_Record', new TableColumn({
            name: 'session_sync_retry_count',
            type: 'int',
            default: 0,
            comment: 'SessionId同步重试次数，超过阈值后不再尝试',
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('Followup_Record', 'session_sync_retry_count');
    }
}
