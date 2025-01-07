import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';
import { Customer } from '../../customer/entities/customer.entity';
import { User } from '../../user/entities/user.entity';

@Entity('Advice')
export class Advice {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'OrderID' })
  orderID: string;

  @Column({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @ManyToOne(() => AdviceModule)
  @JoinColumn({ name: 'Advice_Module_ID', referencedColumnName: 'id' })
  adviceModule: AdviceModule;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @ManyToOne(() => AdviceType)
  @JoinColumn({ name: 'Advice_Type_ID', referencedColumnName: 'id' })
  adviceType: AdviceType;

  @Column({ name: 'Prompt_ID', nullable: true })
  promptId: number | null;

  @Column({ name: 'Assign_User_ID' })
  assignUserId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'Assign_User_ID', referencedColumnName: 'id' })
  assignUser: User;

  @Column({ name: 'Advice_User_ID' })
  adviceUserId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'Advice_User_ID', referencedColumnName: 'id' })
  adviceUser: User;

  @Column({ name: 'Advice_Text', default: '' })
  adviceText: string;

  @Column({ name: 'datetime', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  datetime: Date;

  @Column({ name: 'Enable', default: 0 })
  enable: number;

  @Column({ name: 'AI_Created', default: 0 })
  aiCreated: number;
}
