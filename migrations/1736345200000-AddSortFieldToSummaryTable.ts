import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSortFieldToSummaryTable1736345200000 implements MigrationInterface {
    name = 'AddSortFieldToSummaryTable1736345200000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 检查并添加sort字段（如果不存在）
        const table = await queryRunner.getTable('Summary');
        const sortColumn = table?.columns.find(column => column.name === 'sort');
        
        if (!sortColumn) {
            await queryRunner.query(`
                ALTER TABLE \`Summary\` 
                ADD COLUMN \`sort\` INT NOT NULL DEFAULT 0 COMMENT '排序字段，用于阳性指标显示顺序'
            `);
            
            // 添加索引以提高排序查询性能
            await queryRunner.query(`
                ALTER TABLE \`Summary\` 
                ADD INDEX \`idx_sort\` (\`sort\`)
            `);
            
            // 为现有数据设置默认排序值（可选：按ID排序）
            await queryRunner.query(`
                UPDATE \`Summary\` SET \`sort\` = \`ID\` WHERE \`sort\` = 0
            `);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 删除索引
        await queryRunner.query(`
            ALTER TABLE \`Summary\` 
            DROP INDEX \`idx_sort\`
        `);
        
        // 删除sort字段
        await queryRunner.query(`
            ALTER TABLE \`Summary\` 
            DROP COLUMN \`sort\`
        `);
    }
}
