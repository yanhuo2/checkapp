import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 添加密码安全相关功能
 * 1. 创建弱密码字典表
 * 2. 为User表添加强制修改密码标识
 * 3. 添加密码策略配置到System_Config
 */
export class AddPasswordSecurity1746000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. 创建弱密码字典表
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS Weak_Password_Dict (
        id INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
        password VARCHAR(100) NOT NULL COMMENT '弱密码',
        description VARCHAR(200) NULL COMMENT '描述',
        is_enable TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        UNIQUE KEY uk_password (password)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='弱密码字典表';
    `);

    // 2. 为User表添加强制修改密码标识
    await queryRunner.query(`
      ALTER TABLE User 
      ADD COLUMN force_change_password TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否强制修改密码' AFTER Enable;
    `);

    // 3. 插入常见弱密码到字典
    await queryRunner.query(`
      INSERT INTO Weak_Password_Dict (password, description) VALUES
      ('123', '连续数字'),
      ('123456', '连续数字'),
      ('1234567', '连续数字'),
      ('12345678', '连续数字'),
      ('123456789', '连续数字'),
      ('password', '常见密码'),
      ('Password', '常见密码'),
      ('PASSWORD', '常见密码'),
      ('123123', '重复数字'),
      ('111111', '重复数字'),
      ('000000', '重复数字'),
      ('666666', '重复数字'),
      ('888888', '重复数字'),
      ('abc123', '常见密码'),
      ('admin', '常见密码'),
      ('admin123', '常见密码'),
      ('root', '常见密码'),
      ('root123', '常见密码'),
      ('qwerty', '常见密码'),
      ('123qwe', '常见密码'),
      ('1q2w3e', '常见密码'),
      ('welcome', '常见密码'),
      ('Welcome', '常见密码'),
      ('Welcome1', '常见密码'),
      ('P@ssw0rd', '常见密码'),
      ('P@ssword', '常见密码')
      ON DUPLICATE KEY UPDATE password = VALUES(password);
    `);

    // 4. 添加密码策略配置
    await queryRunner.query(`
      INSERT INTO System_Config 
      (config_key, config_value, config_type, category, label, description, is_sensitive, is_public, validation_rule, default_value, sort_order, is_enable, created_by) 
      VALUES
      ('password_policy_enabled', 'true', 'boolean', '安全策略', '启用密码策略', '是否启用密码复杂度策略', 0, 1, NULL, 'true', 100, 1, 'system'),
      ('password_min_length', '8', 'number', '安全策略', '密码最小长度', '密码最少需要多少位字符', 0, 1, '{"min": 6, "max": 32}', '8', 101, 1, 'system'),
      ('password_require_uppercase', 'true', 'boolean', '安全策略', '需要大写字母', '密码是否必须包含大写字母', 0, 1, NULL, 'true', 102, 1, 'system'),
      ('password_require_lowercase', 'true', 'boolean', '安全策略', '需要小写字母', '密码是否必须包含小写字母', 0, 1, NULL, 'true', 103, 1, 'system'),
      ('password_require_number', 'true', 'boolean', '安全策略', '需要数字', '密码是否必须包含数字', 0, 1, NULL, 'true', 104, 1, 'system'),
      ('password_require_special', 'true', 'boolean', '安全策略', '需要特殊字符', '密码是否必须包含特殊字符(@#$%^&*等)', 0, 1, NULL, 'false', 105, 1, 'system'),
      ('weak_password_check_enabled', 'true', 'boolean', '安全策略', '启用弱密码检查', '是否检查弱密码字典', 0, 1, NULL, 'true', 106, 1, 'system')
      ON DUPLICATE KEY UPDATE config_key = VALUES(config_key);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除密码策略配置
    await queryRunner.query(`
      DELETE FROM System_Config WHERE config_key IN (
        'password_policy_enabled',
        'password_min_length',
        'password_require_uppercase',
        'password_require_lowercase',
        'password_require_number',
        'password_require_special',
        'weak_password_check_enabled'
      );
    `);

    // 删除User表的强制修改密码字段
    await queryRunner.query(`
      ALTER TABLE User DROP COLUMN force_change_password;
    `);

    // 删除弱密码字典表
    await queryRunner.query(`
      DROP TABLE IF EXISTS Weak_Password_Dict;
    `);
  }
}

