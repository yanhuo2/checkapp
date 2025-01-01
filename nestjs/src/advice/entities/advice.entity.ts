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

  @ManyToOne(() => AdviceModule, adviceModule => adviceModule.advices)
  @JoinColumn({ name: 'adviceModuleId', referencedColumnName: 'id' })
  adviceModule: AdviceModule;

  @ManyToOne(() => AdviceType, adviceType => adviceType.advices)
  @JoinColumn({ name: 'adviceTypeId', referencedColumnName: 'id' })
  adviceType: AdviceType;

  @Column()
  promptId: number;

  @Column()
  adviceText: string;

  @ManyToOne(() => Customer, customer => customer.assignedAdvices)
  @JoinColumn({ name: 'assignUserId', referencedColumnName: 'id' })
  assignUser: Customer;

  @ManyToOne(() => Customer, customer => customer.givenAdvices)
  @JoinColumn({ name: 'adviceUserId', referencedColumnName: 'id' })
  adviceUser: Customer;

  @Column()
  datetime: Date;

  @Column()
  enable: boolean;

  @Column()
  aiCreated: boolean;
}
