import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';

@Entity('Checkin_Interval')
export class CheckinInterval {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'Name' })
  name: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.interval)
  checkinGoals: CheckinGoal[];
}
