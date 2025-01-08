import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

@Entity()
export class Prompt {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'UserID' })
  userId: number;

  @Column({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @ManyToOne(() => User, (user) => user.prompts)
  user: User;

  @ManyToOne(() => AdviceModule, (adviceModule) => adviceModule.prompts)
  adviceModule: AdviceModule;

  @ManyToOne(() => AdviceType, (adviceType) => adviceType.prompts)
  adviceType: AdviceType;

  @Column('text')
  prompt: string;
}
