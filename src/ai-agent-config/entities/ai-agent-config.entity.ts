import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * AI智能体配置实体
 * 用于管理外呼任务的AI智能体配置信息
 */
@Entity('ai_agent_configs')
export class AiAgentConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', comment: 'AI智能体ID' })
  aiAgentId: number;

  @Column({ type: 'varchar', length: 200, comment: '配置名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '配置描述' })
  description: string;

  @Column({ type: 'simple-array', nullable: true, comment: '必选字段列表，以逗号分隔' })
  requiredFields: string[];

  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  isActive: boolean;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}

