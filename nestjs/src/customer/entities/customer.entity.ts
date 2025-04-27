import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { Order } from '../../order/entities/order.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';
import { Advice } from '../../advice/entities/advice.entity';

@Entity('Customer')
export class Customer {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ unique: true, name: 'Customer_Number' })
  customerId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20 })
  phone: string;

  @Column({ length: 10 })
  gender: string;

  @Column({ type: 'int', default: 0, comment: '用户状态：0-未邀请，1-已邀请' })
  status: number;

  @OneToMany(() => CheckinGoal, (checkinGoal) => checkinGoal.customer)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => Order, (order) => order.customer)
  orders: Order[];

  @OneToMany(() => CheckinRecord, (checkinRecord) => checkinRecord.customer)
  checkinRecords: CheckinRecord[];

  @OneToMany(() => Advice, (advice) => advice.assignUser)
  assignedAdvices: Advice[];

  @OneToMany(() => Advice, (advice) => advice.adviceUser)
  givenAdvices: Advice[];
}
