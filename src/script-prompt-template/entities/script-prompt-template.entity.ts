import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('Script_Prompt_Template')
export class ScriptPromptTemplate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'version_name', length: 100, unique: true, comment: '版本名称' })
  versionName: string;

  @Column({ name: 'main_prompt', type: 'text', comment: '主提示词（话术提示词）' })
  mainPrompt: string;

  @Column({ name: 'style_prompt', type: 'text', nullable: true, comment: '样式提示词' })
  stylePrompt: string;

  @Column({ name: 'is_official', type: 'tinyint', default: 0, comment: '是否设置为正式版本（0-否，1-是）' })
  isOfficial: number;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;
}
