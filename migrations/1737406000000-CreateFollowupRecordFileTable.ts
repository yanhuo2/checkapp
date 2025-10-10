import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";

export class CreateFollowupRecordFileTable1737406000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "Followup_Record_File",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
            comment: "主键ID",
          },
          {
            name: "record_id",
            type: "int",
            comment: "关联的随访记录ID",
          },
          {
            name: "file_name",
            type: "varchar",
            length: "255",
            comment: "原始文件名",
          },
          {
            name: "file_path",
            type: "varchar",
            length: "500",
            comment: "文件存储路径",
          },
          {
            name: "file_size",
            type: "bigint",
            comment: "文件大小（字节）",
          },
          {
            name: "file_type",
            type: "varchar",
            length: "100",
            comment: "文件类型（MIME类型）",
          },
          {
            name: "uuid_name",
            type: "varchar",
            length: "100",
            comment: "UUID编码的文件名",
          },
          {
            name: "upload_time",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            comment: "上传时间",
          },
          {
            name: "create_time",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            comment: "创建时间",
          },
          {
            name: "update_time",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
            comment: "更新时间",
          },
        ],
        foreignKeys: [
          {
            name: "FK_followup_record_file_record_id",
            columnNames: ["record_id"],
            referencedTableName: "Followup_Record",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
          },
        ],
      }),
      true
    );

    // 创建索引
    await queryRunner.createIndex(
      "Followup_Record_File",
      new TableIndex({
        name: "IDX_followup_record_file_record_id",
        columnNames: ["record_id"],
      })
    );

    await queryRunner.createIndex(
      "Followup_Record_File",
      new TableIndex({
        name: "IDX_followup_record_file_upload_time",
        columnNames: ["upload_time"],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("Followup_Record_File");
  }
}
