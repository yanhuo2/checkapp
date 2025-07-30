import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CustomerRelationship } from './customer-relationship.entity';

/**
 * 关系类型实体
 * 定义系统支持的各种关系类型
 */
@Entity('Relationship_Type')
@Index(['code'])
@Index(['sortOrder'])
@Index(['isActive'])
export class RelationshipType {
  /**
   * 主键，自增
   */
  @PrimaryGeneratedColumn({
    type: 'int',
    comment: '主键，自增',
  })
  id: number;

  /**
   * 关系类型编码
   */
  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
    comment: '关系类型编码',
  })
  code: string;

  /**
   * 关系类型名称
   */
  @Column({
    type: 'varchar',
    length: 50,
    comment: '关系类型名称',
  })
  name: string;

  // 注意：reverse_type_id 字段已从数据库架构中移除
  // 反向关系逻辑由应用程序代码处理

  /**
   * 是否为对称关系
   */
  @Column({
    name: 'is_symmetric',
    type: 'tinyint',
    default: 0,
    comment: '是否为对称关系，1-是，0-否',
  })
  isSymmetric: number;

  /**
   * 是否启用
   */
  @Column({
    name: 'is_active',
    type: 'tinyint',
    default: 1,
    comment: '是否启用，1-启用，0-禁用',
  })
  isActive: number;

  /**
   * 显示排序顺序
   */
  @Column({
    name: 'sort_order',
    type: 'int',
    default: 0,
    comment: '显示排序顺序',
  })
  sortOrder: number;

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
   * 关联的客户关系记录
   */
  @OneToMany(() => CustomerRelationship, (relationship) => relationship.relationshipType)
  customerRelationships: CustomerRelationship[];

  /**
   * 是否为对称关系的布尔值getter
   */
  get isSymmetricBool(): boolean {
    return this.isSymmetric === 1;
  }

  /**
   * 是否启用的布尔值getter
   */
  get isActiveBool(): boolean {
    return this.isActive === 1;
  }
} 