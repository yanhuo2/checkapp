import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 系统配置实体
 */
@Entity('System_Config')
export class SystemConfig {
  @PrimaryGeneratedColumn({ comment: '主键ID' })
  id: number;

  @Column({ name: 'config_key', type: 'varchar', length: 100, unique: true, comment: '配置键（唯一）' })
  configKey: string;

  @Column({ name: 'config_value', type: 'text', nullable: true, comment: '配置值' })
  configValue: string;

  @Column({
    name: 'config_type',
    type: 'enum',
    enum: ['string', 'number', 'boolean', 'json', 'text'],
    default: 'string',
    comment: '配置类型',
  })
  configType: 'string' | 'number' | 'boolean' | 'json' | 'text';

  @Column({ type: 'varchar', length: 50, comment: '配置分类' })
  category: string;

  @Column({ type: 'varchar', length: 200, comment: '配置标签（显示名称）' })
  label: string;

  @Column({ type: 'text', nullable: true, comment: '配置说明' })
  description: string;

  @Column({ name: 'is_sensitive', type: 'tinyint', width: 1, default: 0, comment: '是否敏感信息（密码、密钥等）' })
  isSensitive: number;

  @Column({ name: 'is_public', type: 'tinyint', width: 1, default: 0, comment: '是否允许前端访问' })
  isPublic: number;

  @Column({ name: 'validation_rule', type: 'text', nullable: true, comment: '验证规则（JSON格式）' })
  validationRule: string;

  @Column({ name: 'default_value', type: 'text', nullable: true, comment: '默认值' })
  defaultValue: string;

  @Column({ name: 'sort_order', type: 'int', default: 0, comment: '排序顺序' })
  sortOrder: number;

  @Column({ name: 'is_enable', type: 'tinyint', width: 1, default: 1, comment: '是否启用' })
  isEnable: number;

  @Column({ name: 'created_by', type: 'varchar', length: 100, nullable: true, comment: '创建人' })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'varchar', length: 100, nullable: true, comment: '更新人' })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', comment: '更新时间' })
  updatedAt: Date;
}

