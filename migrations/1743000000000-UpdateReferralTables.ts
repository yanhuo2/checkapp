import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from "typeorm";

export class UpdateReferralTables1743000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const referralTable = await queryRunner.getTable("referral_records");
    if (referralTable) {
      const uniqueIndex = referralTable.indices.find(
        (index) => index.name === "uk_order_recommended_dept"
      );
      if (uniqueIndex) {
        await queryRunner.dropIndex("referral_records", uniqueIndex);
      }
      const departmentForeignKey = referralTable.foreignKeys.find((fk) =>
        fk.columnNames.includes("department_id")
      );
      if (departmentForeignKey) {
        await queryRunner.dropForeignKey(
          "referral_records",
          departmentForeignKey
        );
      }
      const recommendedForeignKey = referralTable.foreignKeys.find((fk) =>
        fk.columnNames.includes("recommended_dept_id")
      );
      if (recommendedForeignKey) {
        await queryRunner.dropForeignKey(
          "referral_records",
          recommendedForeignKey
        );
      }
      if (referralTable.findColumnByName("recommended_dept_id")) {
        await queryRunner.dropColumn("referral_records", "recommended_dept_id");
      }
      if (referralTable.findColumnByName("department_id")) {
        await queryRunner.dropColumn("referral_records", "department_id");
      }
      if (referralTable.findColumnByName("referral_date")) {
        await queryRunner.renameColumn(
          "referral_records",
          "referral_date",
          "expected_visit_date"
        );
        await queryRunner.changeColumn(
          "referral_records",
          "expected_visit_date",
          new TableColumn({
            name: "expected_visit_date",
            type: "date",
            isNullable: true,
            comment: "期望就诊日期",
          })
        );
      }
      await queryRunner.addColumn(
        "referral_records",
        new TableColumn({
          name: "department_name",
          type: "varchar",
          length: "255",
          isNullable: true,
          comment: "转诊科室名称",
        })
      );
      await queryRunner.addColumn(
        "referral_records",
        new TableColumn({
          name: "referral_date",
          type: "date",
          isNullable: true,
          comment: "转诊日期",
        })
      );
    }

    await queryRunner.addColumns("referral_reason_analysis", [
      new TableColumn({
        name: "recommended_department_key",
        type: "varchar",
        length: "100",
        isNullable: true,
        comment: "推荐科室标识",
      }),
      new TableColumn({
        name: "recommended_department_name",
        type: "varchar",
        length: "255",
        isNullable: true,
        comment: "推荐科室名称",
      }),
      new TableColumn({
        name: "recommended_department_icon",
        type: "varchar",
        length: "100",
        isNullable: true,
        comment: "推荐科室图标类名",
      }),
      new TableColumn({
        name: "recommended_department_description",
        type: "text",
        isNullable: true,
        comment: "推荐科室描述",
      }),
      new TableColumn({
        name: "recommended_department_icon_color",
        type: "varchar",
        length: "50",
        isNullable: true,
        comment: "推荐科室图标颜色",
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const referralTable = await queryRunner.getTable("referral_records");
    if (referralTable) {
      if (referralTable.findColumnByName("referral_date")) {
        await queryRunner.dropColumn("referral_records", "referral_date");
      }
      if (referralTable.findColumnByName("department_name")) {
        await queryRunner.dropColumn("referral_records", "department_name");
      }
      if (referralTable.findColumnByName("expected_visit_date")) {
        await queryRunner.renameColumn(
          "referral_records",
          "expected_visit_date",
          "referral_date"
        );
        await queryRunner.changeColumn(
          "referral_records",
          "referral_date",
          new TableColumn({
            name: "referral_date",
            type: "date",
            isNullable: true,
            comment: "建议就诊日期",
          })
        );
      }
      if (!referralTable.findColumnByName("department_id")) {
        await queryRunner.addColumn(
          "referral_records",
          new TableColumn({
            name: "department_id",
            type: "int",
            isNullable: true,
            comment: "转诊科室ID（关联 referral_departments）",
          })
        );
      }
      if (!referralTable.findColumnByName("recommended_dept_id")) {
        await queryRunner.addColumn(
          "referral_records",
          new TableColumn({
            name: "recommended_dept_id",
            type: "int",
            isNullable: true,
            comment: "推荐科室ID（关联 referral_departments）",
          })
        );
      }
      await queryRunner.createForeignKey(
        "referral_records",
        new TableForeignKey({
          columnNames: ["department_id"],
          referencedTableName: "referral_departments",
          referencedColumnNames: ["id"],
          onDelete: "NO ACTION",
          onUpdate: "NO ACTION",
        })
      );
      await queryRunner.createForeignKey(
        "referral_records",
        new TableForeignKey({
          columnNames: ["recommended_dept_id"],
          referencedTableName: "referral_departments",
          referencedColumnNames: ["id"],
          onDelete: "NO ACTION",
          onUpdate: "NO ACTION",
        })
      );
      await queryRunner.createIndex(
        "referral_records",
        new TableIndex({
          name: "uk_order_recommended_dept",
          columnNames: ["order_id", "recommended_dept_id"],
          isUnique: true,
        })
      );
    }

    const reasonTable = await queryRunner.getTable("referral_reason_analysis");
    if (reasonTable) {
      const columnsToDrop = [
        "recommended_department_key",
        "recommended_department_name",
        "recommended_department_icon",
        "recommended_department_description",
        "recommended_department_icon_color",
      ].filter((columnName) => reasonTable.findColumnByName(columnName));
      if (columnsToDrop.length > 0) {
        for (const columnName of columnsToDrop) {
          await queryRunner.dropColumn("referral_reason_analysis", columnName);
        }
      }
    }
  }
}
