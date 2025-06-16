import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueIndexToAdvice1718100000000 implements MigrationInterface {
    name = 'AddUniqueIndexToAdvice1718100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 先检查是否存在重复记录
        const duplicates = await queryRunner.query(`
            SELECT OrderID, Advice_Module_ID, Advice_Type_ID, COUNT(*) as count
            FROM Advice
            GROUP BY OrderID, Advice_Module_ID, Advice_Type_ID
            HAVING COUNT(*) > 1
        `);

        if (duplicates && duplicates.length > 0) {
            console.log('发现重复记录，正在处理...');
            
            // 对于每组重复记录，保留一条，删除其余的
            for (const dup of duplicates) {
                // 获取该组的所有记录ID
                const records = await queryRunner.query(`
                    SELECT ID
                    FROM Advice
                    WHERE OrderID = ? AND Advice_Module_ID = ? AND Advice_Type_ID = ?
                    ORDER BY ID
                `, [dup.OrderID, dup.Advice_Module_ID, dup.Advice_Type_ID]);
                
                // 保留第一条记录，删除其余的
                const keepId = records[0].ID;
                const deleteIds = records.slice(1).map(r => r.ID);
                
                if (deleteIds.length > 0) {
                    await queryRunner.query(`
                        DELETE FROM Advice
                        WHERE ID IN (${deleteIds.join(',')})
                    `);
                    console.log(`已删除重复记录: OrderID=${dup.OrderID}, ModuleID=${dup.Advice_Module_ID}, TypeID=${dup.Advice_Type_ID}, 删除数量: ${deleteIds.length}`);
                }
            }
        }

        // 添加唯一索引
        await queryRunner.query(`
            CREATE UNIQUE INDEX \`IDX_ADVICE_ORDER_MODULE_TYPE\` ON \`Advice\` (\`OrderID\`, \`Advice_Module_ID\`, \`Advice_Type_ID\`)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX \`IDX_ADVICE_ORDER_MODULE_TYPE\` ON \`Advice\`
        `);
    }
} 