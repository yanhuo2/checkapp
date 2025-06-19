import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';

@Entity('Checkin_Unit')
export class CheckinUnit {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 50 })
  name: string;

  @OneToMany(() => CheckinGoal, (checkinGoal) => checkinGoal.unit)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => CheckinRecord, (checkinRecord) => checkinRecord.unit)
  checkinRecords: CheckinRecord[];
}
