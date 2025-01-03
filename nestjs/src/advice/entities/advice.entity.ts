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

  @Column()
  adviceModuleId: number;

  @ManyToOne(() => AdviceModule, adviceModule => adviceModule.advices)
  @JoinColumn({ name: 'adviceModuleId', referencedColumnName: 'id' })
  adviceModule: AdviceModule;

  @Column()
  adviceTypeId: number;

  @ManyToOne(() => AdviceType, adviceType => adviceType.advices)
  @JoinColumn({ name: 'adviceTypeId', referencedColumnName: 'id' })
  adviceType: AdviceType;

  @Column()
  promptId: number;

  @Column()
  assignUserId: number;

  @ManyToOne(() => Customer, customer => customer.assignedAdvices)
  @JoinColumn({ name: 'assignUserId', referencedColumnName: 'id' })
  assignUser: Customer;

  @Column()
  adviceUserId: number;

  @ManyToOne(() => Customer, customer => customer.givenAdvices)
  @JoinColumn({ name: 'adviceUserId', referencedColumnName: 'id' })
  adviceUser: Customer;

  @Column()
  adviceText: string;

  @Column()
  datetime: Date;

  @Column()
  enable: boolean;

  @Column()
  aiCreated: boolean;
}
