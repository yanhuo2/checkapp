import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { Order } from '../../order/entities/order.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';
import { Advice } from '../../advice/entities/advice.entity';

@Entity('Customer')
export class Customer {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true, name: 'customer_id' })
  customerId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20 })
  phone: string;

  @Column({ length: 10 })
  gender: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.customer)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => Order, order => order.customer)
  orders: Order[];

  @OneToMany(() => CheckinRecord, checkinRecord => checkinRecord.customer)
  checkinRecords: CheckinRecord[];

  @OneToMany(() => Advice, advice => advice.assignUser)
  assignedAdvices: Advice[];

  @OneToMany(() => Advice, advice => advice.adviceUser)
  givenAdvices: Advice[];
}
