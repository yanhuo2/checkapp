import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CheckinGoal } from '../../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../../checkin-record/entities/checkin-record.entity';

@Entity('Checkin_Type')
export class CheckinType {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @Column({ name: 'Icon', type: 'text', nullable: true })
  icon: string;

  @Column({
    name: 'Met',
    type: 'decimal',
    precision: 4,
    scale: 1,
    nullable: true,
  })
  met: number;

  @Column({
    name: 'category',
    length: 20,
    nullable: true,
    default: 'diet',
    comment: '分类：exercise=运动, diet=饮食',
  })
  category: string;

  @OneToMany(() => CheckinGoal, (checkinGoal) => checkinGoal.checkinType)
  checkinGoals: CheckinGoal[];

  @OneToMany(() => CheckinRecord, (checkinRecord) => checkinRecord.checkinType)
  checkinRecords: CheckinRecord[];
}
