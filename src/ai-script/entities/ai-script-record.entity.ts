import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * AI话术记录实体
 * 对应数据库表 Ai_Script_Records
 */
@Entity('Ai_Script_Records')
export class AiScriptRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_id', type: 'bigint' })
  customerId: number;

  @Column({ name: 'followup_type_id', type: 'bigint' })
  followupTypeId: number;

  @Column({ name: 'generated_content', type: 'text' })
  generatedContent: string;

  @Column({ name: 'operator_id', type: 'bigint', nullable: true })
  operatorId: number;

  @Column({ name: 'operator_name', type: 'varchar', length: 100, nullable: true })
  operatorName: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
