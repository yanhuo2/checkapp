import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * TCCC座席池实体
 */
@Entity('tccc_seat_pool')
export class TcccSeatPool {
  @PrimaryGeneratedColumn({ comment: '主键ID' })
  id: number;

  @Column({ 
    name: 'seat_id', 
    length: 100, 
    unique: true,
    comment: 'TCCC座席ID（邮箱格式）' 
  })
  @Index()
  seatId: string;

  @Column({ 
    name: 'seat_name', 
    length: 100,
    nullable: true,
    comment: '座席名称' 
  })
  seatName: string;

  @Column({ 
    name: 'is_active', 
    type: 'tinyint',
    default: 1,
    comment: '是否启用：1-启用 0-禁用' 
  })
  isActive: boolean;

  @Column({ 
    name: 'last_used_user_id', 
    type: 'int',
    nullable: true,
    comment: '最后使用用户ID' 
  })
  @Index()
  lastUsedUserId: number;

  @Column({ 
    name: 'last_used_user_name', 
    length: 100,
    nullable: true,
    comment: '最后使用用户名称' 
  })
  lastUsedUserName: string;

  @Column({ 
    name: 'last_used_at', 
    type: 'datetime',
    nullable: true,
    comment: '最后使用时间' 
  })
  lastUsedAt: Date;

  @Column({ 
    name: 'notes', 
    type: 'text',
    nullable: true,
    comment: '备注信息' 
  })
  notes: string;

  @Column({ 
    name: 'service_source', 
    type: 'varchar',
    length: 20,
    default: 'normal',
    comment: '服务来源：normal-普通服务，ai-AI服务' 
  })
  @Index()
  serviceSource: string;

  @CreateDateColumn({ 
    name: 'created_at',
    comment: '创建时间' 
  })
  createdAt: Date;

  @UpdateDateColumn({ 
    name: 'updated_at',
    comment: '更新时间' 
  })
  updatedAt: Date;
}

