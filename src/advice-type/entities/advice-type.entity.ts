import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceModuleAdviceType } from '../../advice-module-advice-type/entities/advice-module-advice-type.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';

@Entity('Advice_Type')
export class AdviceType {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @OneToMany(() => Advice, (advice) => advice.adviceType)
  advices: Advice[];

  @OneToMany(() => AdviceModuleAdviceType, (amAt) => amAt.adviceType)
  adviceModuleAdviceTypes: AdviceModuleAdviceType[];

  @OneToMany(() => Prompt, (prompt) => prompt.adviceType)
  prompts: Prompt[];
}
