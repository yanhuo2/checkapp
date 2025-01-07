import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('Advice_Module_Advice_Type')
export class AdviceModuleAdviceType {
  @PrimaryColumn({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @PrimaryColumn({ name: 'Advice_Type_ID' })
  adviceTypeId: number;
}
