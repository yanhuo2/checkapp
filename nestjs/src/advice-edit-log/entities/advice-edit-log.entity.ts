import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

@Entity('Advice_Edit_Log')
export class AdviceEditLog {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Advice_ID' })
  adviceId: number;

  @Column({ name: 'Advice_Text', type: 'text' })
  adviceText: string;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @Column({ name: 'Submit_User_ID', default: 0 })
  submitUserId: number;

  @Column({
    name: 'Submit_Time',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  submitTime: Date;

  @Column({ name: 'Is_AI_Generated', type: 'tinyint', default: 0 })
  isAiGenerated: boolean;

  @ManyToOne(() => Advice, (advice) => advice.editLogs)
  @JoinColumn({ name: 'Advice_ID' })
  advice: Advice;

  @ManyToOne(() => AdviceType)
  @JoinColumn({ name: 'Advice_Type_ID' })
  adviceType: AdviceType;
}
