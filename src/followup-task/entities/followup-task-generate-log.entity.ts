import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('Followup_Task_Generate_Log')
export class FollowupTaskGenerateLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, comment: '生成随访任务记录标题' })
  title: string;

  @Column({ type: 'int', comment: '数据量' })
  count: number;

  @Column({ length: 20, comment: '任务状态：completed(已完成)、cancelled(已取消)、failed(失败)' })
  status: string;

  @Column({ length: 100, comment: '操作人' })
  username: string;

  @Column({ length: 240, nullable: true, comment: '备注' })
  mark?: string;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
