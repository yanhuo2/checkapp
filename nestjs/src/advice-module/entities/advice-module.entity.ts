import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

@Entity()
export class AdviceModule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceModule)
  advices: Advice[];

  @OneToMany(() => AdviceType, adviceType => adviceType.adviceModules)
  adviceTypes: AdviceType[];
}
