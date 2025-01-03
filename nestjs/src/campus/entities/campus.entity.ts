import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Groups } from '../../groups/entities/groups.entity';
import { Department } from '../../department/entities/department.entity';

@Entity()
export class Campus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => Groups)
  @JoinColumn({ name: 'groupId' })
  group: Groups;

  @OneToMany(() => Department, department => department.campusId)
  departments: Department[];
}
