import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrderCustomPromptTable1718000000000 implements MigrationInterface {
    name = 'InitialBaseline1747000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
       //数据库定格版本 以当前数据库为基准
       //这样可以避免执行升迁时报错
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        throw new Error("InitialBaseline cannot be rolled back");
    }
} 