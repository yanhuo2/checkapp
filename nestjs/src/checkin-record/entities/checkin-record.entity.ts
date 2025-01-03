import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity()
export class CheckinRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  phone: string;

  @Column()
  checkinTypeId: number;

  @Column('float')
  quantity: number;

  @Column()
  unitId: number;

  @ManyToOne(() => Customer, customer => customer.checkinRecords)
  @JoinColumn({ name: 'phone', referencedColumnName: 'phone' })
  customer: Customer;

  @ManyToOne(() => CheckinType, checkinType => checkinType.checkinRecords)
  @JoinColumn({ name: 'checkinTypeId', referencedColumnName: 'id' })
  checkinType: CheckinType;

  @ManyToOne(() => CheckinUnit, checkinUnit => checkinUnit.checkinRecords)
  @JoinColumn({ name: 'unitId', referencedColumnName: 'id' })
  unit: CheckinUnit;

  @Column()
  completionTime: string;
}
