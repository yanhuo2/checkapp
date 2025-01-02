import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';

@Entity()
export class AdviceType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Advice, advice => advice.adviceType)
  advices: Advice[];
}
