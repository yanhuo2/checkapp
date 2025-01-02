import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';

@Entity()
export class AdviceType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceType)
  advices: Advice[];

  @ManyToMany(() => AdviceModule, adviceModule => adviceModule.adviceTypes)
  adviceModules: AdviceModule[];
}
