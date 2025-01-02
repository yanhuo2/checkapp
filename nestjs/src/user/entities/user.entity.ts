import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Advice } from '../../advice/entities/advice.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  groupId: number;

  @Column()
  campusId: number;

  @Column()
  departmentId: number;

  @Column()
  positionId: number;

  @Column()
  enable: boolean;

  @OneToMany(() => Advice, advice => advice.assignUser)
  assignedAdvices: Advice[];

  @OneToMany(() => Advice, advice => advice.adviceUser)
  givenAdvices: Advice[];

  @OneToMany(() => Review, review => review.user)
  reviews: Review[];
}
