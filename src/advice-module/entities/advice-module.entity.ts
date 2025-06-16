import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';
import { AdviceModuleAdviceType } from '../../advice-module-advice-type/entities/advice-module-advice-type.entity';

@Entity('Advice_Module')
export class AdviceModule {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @OneToMany(() => Advice, (advice) => advice.adviceModule)
  advices: Advice[];

  @OneToMany(() => AdviceModuleAdviceType, (amAt) => amAt.adviceModule)
  adviceModuleAdviceTypes: AdviceModuleAdviceType[];

  @ManyToMany(() => AdviceType)
  @JoinTable({
    name: 'Advice_Module_Advice_Type',
    joinColumn: {
      name: 'Advice_Module_ID',
      referencedColumnName: 'ID',
    },
    inverseJoinColumn: {
      name: 'Advice_Type_ID',
      referencedColumnName: 'ID',
    },
  })
  adviceTypes: AdviceType[];

  @OneToMany(() => Prompt, (prompt) => prompt.adviceModule)
  prompts: Prompt[];
}
