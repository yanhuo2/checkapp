import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateSystemConfigTable1738900000000 implements MigrationInterface {
  name = 'CreateSystemConfigTable1738900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建系统配置表
    await queryRunner.createTable(
      new Table({
        name: 'System_Config',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
            comment: '主键ID',
          },
          {
            name: 'config_key',
            type: 'varchar',
            length: '100',
            isUnique: true,
            isNullable: false,
            comment: '配置键（唯一）',
          },
          {
            name: 'config_value',
            type: 'text',
            isNullable: true,
            comment: '配置值',
          },
          {
            name: 'config_type',
            type: 'enum',
            enum: ['string', 'number', 'boolean', 'json', 'text'],
            default: "'string'",
            comment: '配置类型',
          },
          {
            name: 'category',
            type: 'varchar',
            length: '50',
            isNullable: false,
            comment: '配置分类',
          },
          {
            name: 'label',
            type: 'varchar',
            length: '200',
            isNullable: false,
            comment: '配置标签（显示名称）',
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
            comment: '配置说明',
          },
          {
            name: 'is_sensitive',
            type: 'tinyint',
            width: 1,
            default: 0,
            comment: '是否敏感信息（密码、密钥等）',
          },
          {
            name: 'is_public',
            type: 'tinyint',
            width: 1,
            default: 0,
            comment: '是否允许前端访问',
          },
          {
            name: 'validation_rule',
            type: 'text',
            isNullable: true,
            comment: '验证规则（JSON格式）',
          },
          {
            name: 'default_value',
            type: 'text',
            isNullable: true,
            comment: '默认值',
          },
          {
            name: 'sort_order',
            type: 'int',
            default: 0,
            comment: '排序顺序',
          },
          {
            name: 'is_enable',
            type: 'tinyint',
            width: 1,
            default: 1,
            comment: '是否启用',
          },
          {
            name: 'created_by',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '创建人',
          },
          {
            name: 'updated_by',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '更新人',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建索引
    await queryRunner.createIndex(
      'System_Config',
      new TableIndex({
        name: 'idx_category',
        columnNames: ['category'],
      }),
    );

    await queryRunner.createIndex(
      'System_Config',
      new TableIndex({
        name: 'idx_config_key',
        columnNames: ['config_key'],
      }),
    );

    // 插入初始化配置数据
    await queryRunner.query(`
      INSERT INTO System_Config (config_key, config_value, config_type, category, label, description, is_sensitive, is_public, sort_order) VALUES
      -- 系统基础配置
      ('system.name', '健康档案管理系统', 'string', 'system', '系统名称', '显示在页面标题和Logo旁边', 0, 1, 1),
      ('system.short_name', '健康档案', 'string', 'system', '系统简称', '系统简称', 0, 1, 2),
      ('system.copyright', '© 2025 健康管理系统', 'string', 'system', '版权信息', '页面底部显示的版权信息', 0, 1, 3),
      ('system.version', 'v1.0.0', 'string', 'system', '系统版本', '当前系统版本号', 0, 1, 4),
      ('system.maintenance_mode', 'false', 'boolean', 'system', '维护模式', '开启后非管理员无法访问系统', 0, 1, 5),
      ('system.timezone', 'Asia/Shanghai', 'string', 'system', '时区设置', '系统时区', 0, 0, 6),
      ('system.language', 'zh-CN', 'string', 'system', '默认语言', '系统默认语言', 0, 1, 7),
      
      -- 医院/机构信息
      ('org.hospital_name', '黄冈市中医院', 'string', 'organization', '医院名称', '医院全称', 0, 1, 1),
      ('org.contact_phone', '400-000-0000', 'string', 'organization', '联系电话', '服务热线', 0, 1, 2),
      ('org.address', '', 'text', 'organization', '医院地址', '详细地址', 0, 1, 3),
      ('org.email', '', 'string', 'organization', '联系邮箱', '官方邮箱', 0, 1, 4),
      ('org.business_hours', '08:00-18:00', 'string', 'organization', '营业时间', '工作时间范围', 0, 1, 5),
      
      -- AI服务配置
      ('ai.enabled', 'true', 'boolean', 'ai', 'AI功能开关', '是否启用AI辅助功能', 0, 0, 1),
      ('ai.provider', 'Dify', 'string', 'ai', 'AI服务商', 'OpenAI/Dify/通义千问', 0, 0, 2),
      ('ai.api_key', '', 'string', 'ai', 'API密钥', 'AI服务API密钥', 1, 0, 3),
      ('ai.max_tokens', '4096', 'number', 'ai', '最大Token数', '单次AI请求的最大token数量', 0, 0, 4),
      ('ai.temperature', '0.7', 'number', 'ai', '温度参数', '0-2之间，控制回答的创造性', 0, 0, 5),
      ('ai.timeout', '60', 'number', 'ai', '超时时间', 'AI请求超时时间（秒）', 0, 0, 6),
      
      -- TCCC外呼配置
      ('tccc.sdk_app_id', '1600057069', 'string', 'tccc', 'SDK应用ID', '腾讯云呼叫中心SDK应用ID', 0, 0, 1),
      ('tccc.secret_id', '', 'string', 'tccc', 'Secret ID', '腾讯云访问密钥ID', 1, 0, 2),
      ('tccc.secret_key', '', 'string', 'tccc', 'Secret Key', '腾讯云访问密钥', 1, 0, 3),
      ('tccc.region', '', 'string', 'tccc', '服务区域', '腾讯云服务区域', 0, 0, 4),
      ('tccc.auto_release', 'true', 'boolean', 'tccc', '自动释放座席', '通话结束后自动释放座席资源', 0, 0, 5),
      ('tccc.call_timeout', '300', 'number', 'tccc', '通话超时', '通话超时时间（秒）', 0, 0, 6),
      
      -- 随访配置
      ('followup.default_priority', 'medium', 'string', 'followup', '默认优先级', 'low/medium/high', 0, 0, 1),
      ('followup.reminder_enabled', 'true', 'boolean', 'followup', '随访提醒', '是否开启随访提醒', 0, 0, 2),
      ('followup.reminder_advance_days', '1', 'number', 'followup', '提前提醒天数', '提前几天提醒随访', 0, 0, 3),
      ('followup.auto_assign_enabled', 'false', 'boolean', 'followup', '自动分配', '自动分配随访任务', 0, 0, 4),
      
      -- 数据同步配置
      ('sync.auto_sync_enabled', 'false', 'boolean', 'data_sync', '自动同步开关', '是否开启自动数据同步', 0, 0, 1),
      ('sync.sync_interval', '60', 'number', 'data_sync', '同步间隔', '自动同步间隔（分钟）', 0, 0, 2),
      ('sync.max_retry_count', '3', 'number', 'data_sync', '最大重试次数', '同步失败最大重试次数', 0, 0, 3),
      ('sync.batch_size', '100', 'number', 'data_sync', '批量大小', '每批处理的数据量', 0, 0, 4),
      
      -- 安全配置
      ('security.session_timeout', '1440', 'number', 'security', '会话超时', '会话超时时间（分钟）', 0, 0, 1),
      ('security.password_min_length', '6', 'number', 'security', '密码最小长度', '用户密码最小长度', 0, 0, 2),
      ('security.max_login_attempts', '5', 'number', 'security', '最大登录尝试次数', '登录失败锁定前的最大尝试次数', 0, 0, 3),
      
      -- 文件上传配置
      ('upload.max_file_size', '10', 'number', 'upload', '最大文件大小', '单个文件最大大小（MB）', 0, 0, 1),
      ('upload.allowed_types', '["jpg","jpeg","png","pdf","doc","docx","xls","xlsx","mp3"]', 'json', 'upload', '允许的文件类型', '允许上传的文件类型', 0, 0, 2),
      
      -- 界面显示配置
      ('ui.theme', 'light', 'string', 'ui', '主题风格', 'light/dark/auto', 0, 1, 1),
      ('ui.primary_color', '#1a73e8', 'string', 'ui', '主题色', '系统主题颜色', 0, 1, 2),
      ('ui.default_page_size', '10', 'number', 'ui', '默认每页条数', '列表页面默认每页显示条数', 0, 1, 3),
      ('ui.date_format', 'YYYY-MM-DD', 'string', 'ui', '日期格式', '系统日期显示格式', 0, 1, 4)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除索引
    await queryRunner.dropIndex('System_Config', 'idx_config_key');
    await queryRunner.dropIndex('System_Config', 'idx_category');

    // 删除表
    await queryRunner.dropTable('System_Config');
  }
}

