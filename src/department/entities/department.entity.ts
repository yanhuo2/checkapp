import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Campus } from '../../campus/entities/campus.entity';
import { User } from '../../user/entities/user.entity';

@Entity('Department')
export class Department {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @Column({ name: 'CampusID' })
  campusId: number;

  @ManyToOne(() => Campus, (campus) => campus.departments)
  @JoinColumn({ name: 'CampusID' })
  campus: Campus;

  @OneToMany(() => User, (user) => user.department)
  users: User[];
}
