import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

/**
 * 为User表添加呼入呼出权限字段
 */
export class AddCallPermissionsToUser1738828900000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 添加允许呼出字段
    await queryRunner.addColumn(
      'User',
      new TableColumn({
        name: 'can_call_out',
        type: 'tinyint',
        default: 0,
        comment: '是否允许呼出：1-允许 0-不允许',
      }),
    );

    // 添加允许呼入字段
    await queryRunner.addColumn(
      'User',
      new TableColumn({
        name: 'can_receive_call',
        type: 'tinyint',
        default: 0,
        comment: '是否允许呼入：1-允许 0-不允许',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('User', 'can_call_out');
    await queryRunner.dropColumn('User', 'can_receive_call');
  }
}

