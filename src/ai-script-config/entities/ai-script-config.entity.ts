import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

/**
 * AI话术配置实体
 * 对应数据库表 Ai_Script_Config
 */
@Entity('Ai_Script_Config')
@Index(['configType', 'followupTypeId'], { unique: true })
export class AiScriptConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ 
    name: 'config_type', 
    type: 'varchar', 
    length: 20,
    comment: '配置类型：global=全局控制，followup_type=按随访类型控制'
  })
  configType: string;

  @Column({ 
    name: 'followup_type_id', 
    type: 'int', 
    nullable: true,
    comment: '随访类型ID，当config_type=followup_type时使用'
  })
  followupTypeId: number;

  @Column({ 
    name: 'is_enabled', 
    type: 'tinyint', 
    width: 1, 
    default: 0,
    comment: '是否启用AI话术生成：0=禁用，1=启用'
  })
  isEnabled: number;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}
