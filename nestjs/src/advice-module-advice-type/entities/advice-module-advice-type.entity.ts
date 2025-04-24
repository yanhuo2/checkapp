import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

@Entity('Advice_Module_Advice_Type')
export class AdviceModuleAdviceType {
  @Column({ primary: true, name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @Column({ primary: true, name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @ManyToOne(
    () => AdviceModule,
    (adviceModule) => adviceModule.adviceModuleAdviceTypes,
  )
  @JoinColumn({ name: 'Advice_Module_ID' })
  adviceModule: AdviceModule;

  @ManyToOne(
    () => AdviceType,
    (adviceType) => adviceType.adviceModuleAdviceTypes,
  )
  @JoinColumn({ name: 'Advice_Type_ID' })
  adviceType: AdviceType;
}
