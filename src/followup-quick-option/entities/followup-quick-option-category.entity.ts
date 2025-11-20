import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * 随访快捷选项分类实体
 */
@Entity('followup_quick_option_category')
export class FollowupQuickOptionCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, comment: '分类标识符' })
  categoryId: string;

  @Column({ type: 'varchar', length: 100, comment: '分类名称' })
  name: string;

  @Column({ type: 'int', default: 0, comment: '排序顺序' })
  sortOrder: number;

  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  isActive: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否显示支付方式' })
  hasPaymentOptions: boolean;

  @Column({ type: 'varchar', length: 20, nullable: true, comment: '分类颜色' })
  color: string;

  @OneToMany('FollowupQuickOption', 'category')
  options: any[];

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;
}

