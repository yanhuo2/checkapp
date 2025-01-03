import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity()
export class AdviceModuleAdviceType {
  @PrimaryColumn()
  adviceModuleId: number;

  @PrimaryColumn()  
  adviceTypeId: number;
}
