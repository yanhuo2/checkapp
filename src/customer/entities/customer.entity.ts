import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { Order } from '../../order/entities/order.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';
import { Advice } from '../../advice/entities/advice.entity';

// Customer_Phone实体定义
@Entity('Customer_Phone')
export class CustomerPhone {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'Customer_ID' })
  customerId: number;
  
  @Column({ name: 'Phone', nullable: true, type: 'varchar', length: 50 })
  phone: string;
}

@Entity('Customer')
export class Customer {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ unique: true, name: 'Customer_Number' })
  customerId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 10 })
  gender: string;

  @Column({ name: 'Customer_Number', unique: true, type: 'varchar', length: 50 })
  customerNumber: string;

  @Column({ type: 'date', nullable: true })
  birthday: Date;

  @Column({ type: 'int', default: 0, comment: '用户状态：0-未邀请，1-已邀请' })
  status: number;
  
  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ name: 'remark', nullable: true, type: 'varchar', length: "255" })
  remark: string;
  
  @Column({ length: 255, nullable: true })
  address: string;
  
  @Column({ length: 50, nullable: true })
  occupation: string;
  
  @Column({
    length: 20,
    nullable: true,
    comment: '婚姻状况(未婚、已婚、离异、丧偶)',
  })
  marital_status: string;
  
  @Column({
    type: 'tinyint',
    nullable: true,
    comment: '医保类型(1-城镇职工 2-城乡居民 3-商业保险 4-自费)',
  })
  insurance_type: number;
  
  @Column({ length: 10, nullable: true })
  blood_type: string;
  
  @Column({ length: 50, nullable: true })
  emergency_contact: string;
  
  @Column({ length: 50, nullable: true })
  emergency_phone: string;

  @OneToMany(() => CheckinGoal, (checkinGoal) => checkinGoal.customer)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => Order, (order) => order.customer)
  orders: Order[];

  @OneToMany(() => CheckinRecord, (checkinRecord) => checkinRecord.customer)
  checkinRecords: CheckinRecord[];

  @OneToMany(() => Advice, (advice) => advice.customer)
  advices: Advice[];

  // 注释掉phones关联，使用原始SQL查询代替
  // @OneToMany(() => CustomerPhone, (phone) => phone.customerId)
  // phones: CustomerPhone[];
}
