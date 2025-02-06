import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from '../../customer/entities/customer.entity';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';

@Entity('Checkin_Record')
export class CheckinRecord {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'phone', length: 20 })
  phone: string;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ name: 'Checkin_Type_ID' })
  checkinTypeId: number;

  @Column({ name: 'Quantity', type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ name: 'Unit_ID' })
  unitId: number;

  @Column({ name: 'Completion_Time', type: 'date', default: () => 'CURRENT_DATE' })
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
