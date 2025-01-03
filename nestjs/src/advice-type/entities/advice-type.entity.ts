import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';

@Entity()
export class AdviceType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceType)
  advices: Advice[];

  @ManyToMany(() => AdviceModule, adviceModule => adviceModule.adviceTypes)
  @JoinTable({
    name: 'advice_module_advice_type',
    joinColumn: {
      name: 'advice_type_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'advice_module_id',
      referencedColumnName: 'id',
    },
  })
  adviceModules: AdviceModule[];

  @OneToMany(() => Prompt, prompt => prompt.adviceType)
  prompts: Prompt[];
}
