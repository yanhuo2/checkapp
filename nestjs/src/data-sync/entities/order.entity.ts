import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { DataSourceEntity } from '../../data-source/entities/data-source.entity';

@Entity('Orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ unique: true })
  OrderID: string;

  @Column()
  UserID: string;

  @Column()
  Order_Code: string;

  @Column({ type: 'datetime' })
  Order_Time: Date;

  @Column({ name: 'data_source', type: 'int', nullable: true })
  dataSourceId: number;

  @ManyToOne(() => DataSourceEntity)
  @JoinColumn({ name: 'data_source' })
  dataSource: DataSourceEntity;
}
