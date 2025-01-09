import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { Order } from '../../order/entities/order.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';
import { Advice } from '../../advice/entities/advice.entity';

@Entity()
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  customer_id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  phone: string;

  @Column()
  gender: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.customer)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => Order, order => order.customer)
  orders: Order[];

  @OneToMany(() => CheckinRecord, checkinRecord => checkinRecord.customer_id)
  checkinRecords: CheckinRecord[];

  @OneToMany(() => Advice, advice => advice.assignUser)
  assignedAdvices: Advice[];

  @OneToMany(() => Advice, advice => advice.adviceUser)
  givenAdvices: Advice[];
}
