import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Group } from '../../groups/entities/group.entity';
import { Department } from '../../department/entities/department.entity';
import { User } from '../../user/entities/user.entity';

@Entity('Campus')
export class Campus {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @Column({ name: 'GroupID' })
  groupId: number;

  @ManyToOne(() => Group, (group) => group.campuses)
  @JoinColumn({ name: 'GroupID' })
  group: Group;

  @OneToMany(() => Department, (department) => department.campus)
  departments: Department[];

  @OneToMany(() => User, (user) => user.campus)
  users: User[];
}
