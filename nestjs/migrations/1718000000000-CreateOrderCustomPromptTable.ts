import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrderCustomPromptTable1718000000000 implements MigrationInterface {
    name = 'CreateOrderCustomPromptTable1718000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`Order_Custom_Prompt\` (
                \`ID\` int NOT NULL AUTO_INCREMENT,
                \`OrderID\` varchar(255) NOT NULL,
                \`Custom_Prompt\` text NOT NULL,
                \`Created_At\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
                \`Updated_At\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (\`ID\`),
                UNIQUE INDEX \`IDX_ORDER_CUSTOM_PROMPT_ORDER_ID\` (\`OrderID\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE \`Order_Custom_Prompt\`;
        `);
    }
} 