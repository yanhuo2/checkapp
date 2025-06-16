import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

@Entity('Prompt')
export class Prompt {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'UserID' })
  userId: number;

  @Column({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @Column({ name: 'Prompt', type: 'text' })
  prompt: string;

  @Column({ name: 'isActive', type: 'tinyint', default: 1 })
  isActive: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'UserID' })
  user: User;

  @ManyToOne(() => AdviceModule)
  @JoinColumn({ name: 'Advice_Module_ID' })
  adviceModule: AdviceModule;

  @ManyToOne(() => AdviceType)
  @JoinColumn({ name: 'Advice_Type_ID' })
  adviceType: AdviceType;
}
