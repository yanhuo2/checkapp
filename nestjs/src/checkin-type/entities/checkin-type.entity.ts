import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';

@Entity()
export class CheckinType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.checkinType)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => CheckinRecord, checkinRecord => checkinRecord.checkinType)
  checkinRecords: CheckinRecord[];
}
