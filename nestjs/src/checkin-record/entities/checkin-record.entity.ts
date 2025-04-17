import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';

@Entity('Checkin_Record')
export class CheckinRecord {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number;

  @Column({ name: 'phone', length: 20 })
  phone: string;

  @Column({ name: 'customer_id', length: 50 })
  customerId: string;

  @Column({ name: 'Checkin_Type_ID' })
  checkinTypeId: number;

  @Column({
    name: 'Quantity',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  quantity: number;

  @Column({ name: 'Unit_ID' })
  unitId: number;

  @Column({
    name: 'calories',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value: number | null) => value,
      from: (value: string | null) => (value ? parseFloat(value) : null),
    },
  })
  calories: number | null;

  @Column({
    name: 'Completion_Time',
    type: 'datetime',
    nullable: true,
    transformer: {
      to: (value: Date) => value,
      from: (value: string | Date) => (value ? new Date(value) : null),
    },
  })
  completionTime: Date;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'customerId' })
  customer: Customer;

  @ManyToOne(() => CheckinType)
  @JoinColumn({ name: 'Checkin_Type_ID' })
  checkinType: CheckinType;

  @ManyToOne(() => CheckinUnit)
  @JoinColumn({ name: 'Unit_ID' })
  unit: CheckinUnit;
}
