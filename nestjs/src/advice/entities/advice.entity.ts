import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';
import { Customer } from '../../customer/entities/customer.entity';

@Entity()
export class Advice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderID: string;

  @Column({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @ManyToOne(() => AdviceModule, adviceModule => adviceModule.advices)
  @JoinColumn({ name: 'Advice_Module_ID', referencedColumnName: 'id' })
  adviceModule: AdviceModule;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @ManyToOne(() => AdviceType, adviceType => adviceType.advices)
  @JoinColumn({ name: 'Advice_Type_ID', referencedColumnName: 'id' })
  adviceType: AdviceType;

  @Column({ name: 'Prompt_ID' })
  promptId: number;

  @Column({ name: 'Assign_User_ID' })
  assignUserId: number;

  @ManyToOne(() => Customer, customer => customer.assignedAdvices)
  @JoinColumn({ name: 'Assign_User_ID', referencedColumnName: 'id' })
  assignUser: Customer;

  @Column({ name: 'Advice_User_ID' })
  adviceUserId: number;

  @ManyToOne(() => Customer, customer => customer.givenAdvices)
  @JoinColumn({ name: 'Advice_User_ID', referencedColumnName: 'id' })
  adviceUser: Customer;

  @Column({ name: 'Advice_Text'})
  adviceText: string;

  @Column({ name: 'Datetime'})
  datetime: Date;

  @Column({ name: 'Enable'})
  enable: number;

  @Column({ name: 'AI_Created'})
  aiCreated: number;
}
