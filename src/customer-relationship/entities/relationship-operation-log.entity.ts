import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CustomerRelationship } from './customer-relationship.entity';

/**
 * 关系操作日志实体
 * 记录所有关系操作的详细日志，用于审计和追踪
 */
@Entity('Relationship_Operation_Log')
@Index(['relationshipId'])
@Index(['operationType'])
@Index(['operatorId'])
@Index(['createTime'])
@Index(['operatorName'])
export class RelationshipOperationLog {
  /**
   * 主键，自增
   */
  @PrimaryGeneratedColumn({
    type: 'int',
    comment: '主键，自增',
  })
  id: number;

  /**
   * 关系记录ID
   */
  @Column({
    name: 'relationship_id',
    type: 'int',
    nullable: true,
    comment: '关系记录ID',
  })
  relationshipId: number;

  /**
   * 关联的关系记录
   * 注意：这里不使用外键约束，因为操作日志需要永久保存用于审计
   * 即使关系记录被删除，日志也应该保留
   */
  @ManyToOne(() => CustomerRelationship, { 
    nullable: true,
    createForeignKeyConstraints: false  // 明确禁用外键约束
  })
  @JoinColumn({ name: 'relationship_id' })
  relationship: CustomerRelationship;

  /**
   * 操作类型
   */
  @Column({
    name: 'operation_type',
    type: 'varchar',
    length: 20,
    comment: '操作类型：create-创建，update-更新，delete-删除',
  })
  operationType: string;

  /**
   * 操作人ID
   */
  @Column({
    name: 'operator_id',
    type: 'int',
    comment: '操作人ID',
  })
  operatorId: number;

  /**
   * 操作人姓名
   */
  @Column({
    name: 'operator_name',
    type: 'varchar',
    length: 50,
    comment: '操作人姓名',
  })
  operatorName: string;

  /**
   * 操作人角色
   */
  @Column({
    name: 'operator_role',
    type: 'varchar',
    length: 50,
    comment: '操作人角色',
  })
  operatorRole: string;

  /**
   * 操作详情描述
   */
  @Column({
    name: 'operation_details',
    type: 'text',
    nullable: true,
    comment: '操作详情描述',
  })
  operationDetails: string;

  /**
   * 变更前的数据
   */
  @Column({
    name: 'old_data',
    type: 'json',
    nullable: true,
    comment: '变更前的数据（JSON格式）',
  })
  oldData: any;

  /**
   * 变更后的数据
   */
  @Column({
    name: 'new_data',
    type: 'json',
    nullable: true,
    comment: '变更后的数据（JSON格式）',
  })
  newData: any;

  /**
   * 操作原因
   */
  @Column({
    name: 'operation_reason',
    type: 'varchar',
    length: 200,
    nullable: true,
    comment: '操作原因',
  })
  operationReason: string;

  /**
   * 客户端IP地址
   */
  @Column({
    name: 'client_ip',
    type: 'varchar',
    length: 50,
    nullable: true,
    comment: '客户端IP地址',
  })
  clientIp: string;

  /**
   * 操作时间
   */
  @CreateDateColumn({
    name: 'create_time',
    type: 'datetime',
    comment: '操作时间',
  })
  createTime: Date;
} 