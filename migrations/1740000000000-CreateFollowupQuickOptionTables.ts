import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFollowupQuickOptionTables1740000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建分类表
    await queryRunner.createTable(
      new Table({
        name: 'followup_quick_option_category',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'categoryId',
            type: 'varchar',
            length: '50',
            comment: '分类标识符',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            comment: '分类名称',
          },
          {
            name: 'sortOrder',
            type: 'int',
            default: 0,
            comment: '排序顺序',
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
            comment: '是否启用',
          },
          {
            name: 'hasPaymentOptions',
            type: 'boolean',
            default: false,
            comment: '是否显示支付方式',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建选项表
    await queryRunner.createTable(
      new Table({
        name: 'followup_quick_option',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'categoryId',
            type: 'int',
            comment: '分类ID',
          },
          {
            name: 'content',
            type: 'varchar',
            length: '200',
            comment: '选项内容',
          },
          {
            name: 'sortOrder',
            type: 'int',
            default: 0,
            comment: '排序顺序',
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
            comment: '是否启用',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建支付方式表
    await queryRunner.createTable(
      new Table({
        name: 'followup_payment_option',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            comment: '支付方式名称',
          },
          {
            name: 'sortOrder',
            type: 'int',
            default: 0,
            comment: '排序顺序',
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
            comment: '是否启用',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 添加外键约束
    await queryRunner.createForeignKey(
      'followup_quick_option',
      new TableForeignKey({
        columnNames: ['categoryId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'followup_quick_option_category',
        onDelete: 'CASCADE',
      }),
    );

    // 插入初始数据 - 分类
    await queryRunner.query(`
      INSERT INTO followup_quick_option_category (categoryId, name, sortOrder, hasPaymentOptions) VALUES
      ('pending', '待跟进', 1, false),
      ('confirmed', '确定复查', 2, true),
      ('self_visit', '自行前往', 3, false),
      ('refused', '拒绝复查', 4, false),
      ('unreachable', '未接通/电话错误', 5, false),
      ('outofarea', '外地号码/非本地', 6, false),
      ('other', '其他/特殊情况', 7, false)
    `);

    // 插入初始数据 - 选项
    await queryRunner.query(`
      INSERT INTO followup_quick_option (categoryId, content, sortOrder) VALUES
      -- 待跟进
      (1, '客户有意向，但时间未定', 1),
      (1, '已加微信，后续线上预约', 2),
      (1, '客户表示下周/下月有空再联系', 3),
      -- 确定复查
      (2, '客户已明确表示会来复查', 1),
      (2, '已预约具体日期（如本周六、下周一来）', 2),
      (2, '客户表示明天来、下周来', 3),
      -- 自行前往
      (3, '客户表示有空自行前来', 1),
      (3, '不需要预约，自行安排时间', 2),
      (3, '客户说到时候再说、看时间安排', 3),
      -- 拒绝复查
      (4, '已在其他医院复查', 1),
      (4, '已手术/已治疗', 2),
      (4, '客户表示不需要、没时间、不感兴趣', 3),
      (4, '客户秒挂、沉默挂断、方言拒绝等', 4),
      -- 未接通/电话错误
      (5, '未接听', 1),
      (5, '电话错误/空号/停机', 2),
      (5, '黑名单/号码被拦截', 3),
      (5, '非本人接听', 4),
      -- 外地号码/非本地
      (6, '非本地号码，无法拨通', 1),
      (6, '客户在外地，无法前来', 2),
      (6, '客户表示过年回来再复查', 3),
      -- 其他/特殊情况
      (7, '客户方言沟通困难', 1),
      (7, '客户情绪抵触/不理解', 2),
      (7, '客户表示走单位体检', 3),
      (7, '客户已在本院门诊治疗中', 4)
    `);

    // 插入初始数据 - 支付方式
    await queryRunner.query(`
      INSERT INTO followup_payment_option (name, sortOrder) VALUES
      ('线上支付', 1),
      ('线下团检支付', 2),
      ('线下医保支付', 3),
      ('线下一般支付', 4)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('followup_quick_option');
    await queryRunner.dropTable('followup_payment_option');
    await queryRunner.dropTable('followup_quick_option_category');
  }
}

