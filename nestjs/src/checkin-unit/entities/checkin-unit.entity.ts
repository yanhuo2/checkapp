import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';

@Entity()
export class CheckinUnit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.unit)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => CheckinRecord, checkinRecord => checkinRecord.unit)
  checkinRecords: CheckinRecord[];
}
