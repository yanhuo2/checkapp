import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * 随访快捷选项实体
 */
@Entity('followup_quick_option')
export class FollowupQuickOption {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', comment: '分类ID' })
  categoryId: number;

  @Column({ type: 'varchar', length: 200, comment: '选项内容' })
  content: string;

  @Column({ type: 'int', default: 0, comment: '排序顺序' })
  sortOrder: number;

  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  isActive: boolean;

  @ManyToOne('FollowupQuickOptionCategory', 'options')
  @JoinColumn({ name: 'categoryId' })
  category: any;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;
}

