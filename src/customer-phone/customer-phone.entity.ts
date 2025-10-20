import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';

/**
 * 客户手机号码实体
 * 支持一个客户绑定多个手机号码，每个号码可以有标签
 */
@Entity('Customer_Phone')
export class CustomerPhone {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'Customer_ID' })
  customerId: number;

  @Column({ name: 'Phone', type: 'varchar', length: 50, nullable: true })
  phone: string;

  @Column({ name: 'label', type: 'varchar', length: 50, nullable: true, default: null, comment: '联系人关系标签，如：本人、儿子、女儿、配偶等' })
  label: string;

  @Column({ name: 'is_primary', type: 'tinyint', default: 0, comment: '是否为主要联系号码' })
  isPrimary: number;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'Customer_ID' })
  customer: Customer;
}

