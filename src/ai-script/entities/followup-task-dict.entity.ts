import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

/**
 * 随访任务字典实体
 * 对应数据库表 Followup_Task_Dict
 */
@Entity('Followup_Task_Dict')
export class FollowupTaskDict {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'category', type: 'varchar', length: 50 })
  category: string;

  @Column({ name: 'code', type: 'varchar', length: 50 })
  code: string;

  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'is_auto', type: 'boolean' })
  isAuto: boolean;

  @Column({ name: 'weight_score', type: 'int', nullable: true })
  weight: number;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'parent_id', type: 'int', nullable: true })
  parentId: number;

  @Column({ name: 'handler_class', type: 'varchar', length: 255, nullable: true })
  handlerClass: string;

  @Column({ name: 'icon', type: 'varchar', length: 100, nullable: true })
  icon: string;

  @Column({ name: 'color', type: 'varchar', length: 20, nullable: true })
  color: string;

  @Column({ name: 'create_time', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createTime: Date;

  @Column({ name: 'update_time', type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updateTime: Date;
}
