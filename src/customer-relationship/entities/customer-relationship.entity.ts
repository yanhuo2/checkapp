import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { RelationshipType } from './relationship-type.entity';
import { RelationshipOperationLog } from './relationship-operation-log.entity';

/**
 * 客户关系实体
 * 存储客户之间的关系数据
 */
@Entity('Customer_Relationship')
@Index(['customerId'])
@Index(['relatedCustomerId'])
@Index(['relationshipTypeId'])
@Index(['isPrimary'])
@Index(['emergencyContact'])
@Index(['contactPriority'])
@Index(['status'])
@Index(['createTime'])
@Index(['customerId', 'relatedCustomerId'])
@Index(['customerId', 'relationshipTypeId'])
export class CustomerRelationship {
  /**
   * 主键，自增
   */
  @PrimaryGeneratedColumn({
    type: 'int',
    comment: '主键，自增',
  })
  id: number;

  /**
   * 客户ID（关系发起方）
   */
  @Column({
    name: 'customer_id',
    type: 'int',
    comment: '客户ID（关系发起方）',
  })
  customerId: number;

  /**
   * 客户（关系发起方）
   */
  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  /**
   * 关联的客户ID（关系接收方）
   */
  @Column({
    name: 'related_customer_id',
    type: 'int',
    comment: '关联的客户ID（关系接收方）',
  })
  relatedCustomerId: number;

  /**
   * 关联的客户（关系接收方）
   */
  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'related_customer_id' })
  relatedCustomer: Customer;

  /**
   * 关系类型ID
   */
  @Column({
    name: 'relationship_type_id',
    type: 'int',
    comment: '关系类型ID',
  })
  relationshipTypeId: number;

  /**
   * 关系类型
   */
  @ManyToOne(() => RelationshipType)
  @JoinColumn({ name: 'relationship_type_id' })
  relationshipType: RelationshipType;

  /**
   * 是否为主要关系人
   */
  @Column({
    name: 'is_primary',
    type: 'tinyint',
    default: 0,
    comment: '是否为主要关系人，1-是，0-否',
  })
  isPrimary: number;

  /**
   * 关系备注
   */
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '关系备注',
  })
  notes: string;

  /**
   * 创建人ID
   */
  @Column({
    name: 'created_by',
    type: 'int',
    comment: '创建人ID',
  })
  createdBy: number;

  /**
   * 是否为紧急联系人
   */
  @Column({
    name: 'emergency_contact',
    type: 'tinyint',
    default: 0,
    comment: '是否为紧急联系人，1-是，0-否',
  })
  emergencyContact: number;

  /**
   * 联系优先级
   */
  @Column({
    name: 'contact_priority',
    type: 'int',
    default: 99,
    comment: '联系优先级，数字越小优先级越高',
  })
  contactPriority: number;

  /**
   * 关系状态
   */
  @Column({
    type: 'varchar',
    length: 20,
    default: 'active',
    comment: '关系状态：active-有效，inactive-无效',
  })
  status: string;

  /**
   * 最后联系时间
   */
  @Column({
    name: 'last_contact_time',
    type: 'datetime',
    nullable: true,
    comment: '最后联系时间',
  })
  lastContactTime: Date;

  /**
   * 关系备注说明
   */
  @Column({
    type: 'text',
    nullable: true,
    comment: '关系备注说明',
  })
  remarks: string;

  /**
   * 创建时间
   */
  @CreateDateColumn({
    name: 'create_time',
    type: 'datetime',
    comment: '创建时间',
  })
  createTime: Date;

  /**
   * 更新时间
   */
  @UpdateDateColumn({
    name: 'update_time',
    type: 'datetime',
    comment: '更新时间',
  })
  updateTime: Date;

  /**
   * 关联的操作日志
   */
  @OneToMany(() => RelationshipOperationLog, (log) => log.relationship)
  operationLogs: RelationshipOperationLog[];

  /**
   * 是否为主要关系人的布尔值getter
   */
  get isPrimaryBool(): boolean {
    return this.isPrimary === 1;
  }

  /**
   * 是否为紧急联系人的布尔值getter
   */
  get isEmergencyContactBool(): boolean {
    return this.emergencyContact === 1;
  }

  /**
   * 关系是否有效的布尔值getter
   */
  get isActive(): boolean {
    return this.status === 'active';
  }
} 