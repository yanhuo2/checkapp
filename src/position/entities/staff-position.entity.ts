import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('Staff_Position')
export class StaffPosition {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @OneToMany(() => User, (user) => user.position)
  users: User[];
}
