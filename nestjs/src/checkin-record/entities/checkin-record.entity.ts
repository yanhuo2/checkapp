import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CheckinType } from '../../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../../checkin-unit/entities/checkin-unit.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity("Checkin_Record")
export class CheckinRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  phone: string;

  
  @ManyToOne(() => Customer, customer_id => customer_id.checkinRecords)
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'customer_id' })
  customer_id: string;
  

  @Column({name: "Checkin_Type_ID"})
  checkinTypeId: number;

  @Column('float', { nullable: true })
  quantity: number;

  @Column({name: "Unit_ID"})
  unitId: number;


  @ManyToOne(() => CheckinType, checkinType => checkinType.checkinRecords)
  @JoinColumn({ name: 'Checkin_Type_ID', referencedColumnName: 'id' })
  checkinType: CheckinType;

  @ManyToOne(() => CheckinUnit, checkinUnit => checkinUnit.checkinRecords)
  @JoinColumn({ name: 'Unit_ID', referencedColumnName: 'id' })
  unit: CheckinUnit;

  @Column({name: "Completion_Time"})
  completionTime: string;
}
