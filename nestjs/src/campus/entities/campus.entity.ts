import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Groups } from '../../groups/entities/groups.entity';
import { Department } from '../../department/entities/department.entity';

@Entity('Campus')
export class Campus {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'Name' })
  name: string;

  @Column({ name: 'GroupID' })
  groupId: number;

  @ManyToOne(() => Groups)
  @JoinColumn({ name: 'GroupID' })
  group: Groups;

  @OneToMany(() => Department, department => department.campusId)
  departments: Department[];
}
