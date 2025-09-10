import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('Followup_Task_Dict')
export class FollowupTaskDict {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, comment: '任务类别，如"检前提醒"、"检后随访"等' })
  category: string;

  @Column({ length: 50, unique: true, comment: '任务编码，唯一标识，如"before_check"、"after_check_vip"等' })
  code: string;

  @Column({ length: 100, comment: '任务名称，如"检前提醒任务"、"VIP检后随访任务"等' })
  name: string;

  @Column({ name: 'is_auto', type: 'tinyint', width: 1, default: true, comment: '是否有系统自动生成：1-是，0-否' })
  isAuto: boolean;

  @Column({ name: 'weight_score', type: 'decimal', precision: 5, scale: 2, nullable: true, comment: '任务权重分值，用于工作量计算' })
  weightScore?: number;

  @Column({ name: 'sort_order', type: 'int', comment: '显示排序顺序' })
  sortOrder: number;

  @Column({ name: 'is_active', type: 'tinyint', width: 1, default: true, comment: '是否启用：1-启用，0-禁用' })
  isActive: boolean;

  @Column({ name: 'parent_id', type: 'int', nullable: true, comment: '父级任务ID，用于构建任务层级关系' })
  parentId?: number;

  @Column({ length: 100, nullable: true, comment: '任务图标类名，如\'fas fa-exclamation-triangle\'' })
  icon?: string;

  @Column({ length: 20, nullable: true, comment: '任务颜色代码，如\'#dc3545\'' })
  color?: string;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
