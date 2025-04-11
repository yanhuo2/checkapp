import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Advice } from './advice.entity';

@Entity('Advice_Edit_Log')
export class AdviceEditLog {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  OrderID: string;

  @Column({ name: 'Content', type: 'text' })
  Content: string;

  @Column({ name: 'datetime', type: 'datetime' })
  datetime: Date;

  @Column({ name: 'Is_AI_Generated', type: 'boolean', default: false })
  Is_AI_Generated: boolean;

  @Column({ name: 'User_ID' })
  User_ID: number;

  @ManyToOne(() => Advice)
  @JoinColumn({ name: 'Advice_ID' })
  advice: Advice;

  @Column({ name: 'Advice_ID' })
  Advice_ID: number;
}
