import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';

@Entity('Checkin_Interval')
export class CheckinInterval {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 50 })
  name: string;

  @OneToMany(() => CheckinGoal, (checkinGoal) => checkinGoal.interval)
  checkinGoals: CheckinGoal[];
}
