import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Groups } from '../../groups/entities/groups.entity';
import { Campus } from '../../campus/entities/campus.entity';
import { Department } from '../../department/entities/department.entity';
import { Position } from '../../position/entities/position.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';
import { Review } from '../../review/entities/review.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  groupId: number;

  @ManyToOne(() => Groups, { nullable: false })
  @JoinColumn({ name: 'groupId' })
  group: Groups;

  @Column()
  campusId: number;

  @ManyToOne(() => Campus, { nullable: false })
  @JoinColumn({ name: 'campusId' })
  campus: Campus;

  @Column()
  departmentId: number;

  @ManyToOne(() => Department, { nullable: false })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column()
  positionId: number;

  @ManyToOne(() => Position, { nullable: false })
  @JoinColumn({ name: 'positionId' })
  position: Position;

  @Column({ default: 1 })
  enable: number;

  @OneToMany(() => Prompt, prompt => prompt.user)
  prompts: Prompt[];

  @OneToMany(() => Review, review => review.user)
  reviews: Review[];
}

