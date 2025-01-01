import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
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
  @JoinTable({
    name: 'advice_module_advice_type',
    joinColumn: {
      name: 'adviceTypeId',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'adviceModuleId',
      referencedColumnName: 'id',
    },
  })
  adviceModules: AdviceModule[];
}
