import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Order } from '../../order/entities/order.entity';
import { AdviceModule } from '../../advice-module/entities/advice-module.entity';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';
import { User } from '../../user/entities/user.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';
import { AdviceEditLog } from '../../advice-edit-log/entities/advice-edit-log.entity';

@Entity('Advice')
export class Advice {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'OrderID' })
  orderId: string;

  @Column({ name: 'Advice_Module_ID' })
  adviceModuleId: number;

  @Column({ name: 'Advice_Type_ID' })
  adviceTypeId: number;

  @Column({ name: 'Prompt_ID', nullable: true })
  promptId: number;

  @Column({ name: 'Advice_Text', type: 'text' })
  adviceText: string;

  @Column({ name: 'Assign_User_ID' })
  assignUserId: number;

  @Column({ name: 'Advice_User_ID' })
  adviceUserId: number;

  @Column({
    name: 'datetime',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  datetime: Date;

  @Column({ name: 'Enable', type: 'tinyint', default: 0 })
  enable: boolean;

  @Column({ name: 'AI_Created', type: 'tinyint', default: 0 })
  aiCreated: boolean;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'OrderID', referencedColumnName: 'orderId' })
  order: Order;

  @ManyToOne(() => AdviceModule)
  @JoinColumn({ name: 'Advice_Module_ID' })
  adviceModule: AdviceModule;

  @ManyToOne(() => AdviceType)
  @JoinColumn({ name: 'Advice_Type_ID' })
  adviceType: AdviceType;

  @ManyToOne(() => Prompt)
  @JoinColumn({ name: 'Prompt_ID' })
  prompt: Prompt;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'Assign_User_ID' })
  assignUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'Advice_User_ID' })
  adviceUser: User;

  @OneToMany(() => AdviceEditLog, (editLog) => editLog.advice)
  editLogs: AdviceEditLog[];
}
