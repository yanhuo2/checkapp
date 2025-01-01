import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';

@Entity()
export class CheckinInterval {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => CheckinGoal, checkinGoal => checkinGoal.interval)
  checkinGoals: CheckinGoal[];
}
