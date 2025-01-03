import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';

@Entity()
export class AdviceModule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceModule)
  advices: Advice[];

  @ManyToMany(() => AdviceType, adviceType => adviceType.adviceModules)
  @JoinTable({
    name: 'advice_module_advice_type',
    joinColumn: {
      name: 'advice_module_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'advice_type_id',
      referencedColumnName: 'id',
    },
  })
  adviceTypes: AdviceType[];

  @OneToMany(() => Prompt, prompt => prompt.adviceModule)
  prompts: Prompt[];
}
