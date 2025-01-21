import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../../checkin-interval/entities/checkin-interval.entity';

@Entity('Checkin_Goal')
export class CheckinGoal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  phone: string;

  @Column({ name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => Customer, customer => customer.checkinGoals)
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'customer_id' })
  customer: Customer;

  @Column({ name: 'Checkin_Type_ID' })
  checkinTypeId: number;

  @ManyToOne(() => CheckinType, checkinType => checkinType.checkinGoals)
  @JoinColumn({ name: 'Checkin_Type_ID' })
  checkinType: CheckinType;

  @Column()
  quantity: number;

  @Column({ name: 'Unit_ID' })
  unitId: number;

  @ManyToOne(() => CheckinUnit, checkinUnit => checkinUnit.checkinGoals)
  @JoinColumn({ name: 'Unit_ID' })
  unit: CheckinUnit;

  @Column({ name: 'Interval_ID' })
  intervalId: number;

  @Column({ name: 'comparison_operator', default: '>=' })
  comparisonOperator: string;

  @Column({ name: 'is_quantity_required', default: true })
  isQuantityRequired: boolean;

  @ManyToOne(() => CheckinInterval, checkinInterval => checkinInterval.checkinGoals)
  @JoinColumn({ name: 'Interval_ID' })
  interval: CheckinInterval;
}
