import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';

@Entity()
export class AdviceModule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceModule)
  advices: Advice[];
}
