import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Campus } from '../../campus/entities/campus.entity';
import { User } from '../../user/entities/user.entity';

@Entity('Groups')
export class Group {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @OneToMany(() => Campus, (campus) => campus.group)
  campuses: Campus[];

  @OneToMany(() => User, (user) => user.group)
  users: User[];
}
