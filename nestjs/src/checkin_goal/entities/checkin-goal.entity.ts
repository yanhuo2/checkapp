import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../../checkin-interval/entities/checkin-interval.entity';

@Entity()
export class CheckinGoal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  phone: string;

  @ManyToOne(() => Customer, customer => customer.checkinGoals)
  @JoinColumn({ name: 'phone', referencedColumnName: 'phone' })
  customer: Customer;

  @ManyToOne(() => CheckinType, checkinType => checkinType.checkinGoals)
  @JoinColumn({ name: 'checkinTypeId', referencedColumnName: 'id' })
  checkinType: CheckinType;

  @Column()
  quantity: number;

  @ManyToOne(() => CheckinUnit, checkinUnit => checkinUnit.checkinGoals)
  @JoinColumn({ name: 'unitId', referencedColumnName: 'id' })
  unit: CheckinUnit;

  @ManyToOne(() => CheckinInterval, checkinInterval => checkinInterval.checkinGoals)
  @JoinColumn({ name: 'intervalId', referencedColumnName: 'id' })
  interval: CheckinInterval;
}
