import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Group } from '../../groups/entities/group.entity';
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

  @ManyToOne(() => Group)
  @JoinColumn({ name: 'groupId' })
  group: Group;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'campusId' })
  campus: Campus;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @ManyToOne(() => Position)
  @JoinColumn({ name: 'positionId' })
  position: Position;

  @Column({ default: true })
  enable: boolean;

  @OneToMany(() => Prompt, prompt => prompt.user)
  prompts: Prompt[];

  @OneToMany(() => Review, review => review.user)
  reviews: Review[];
}

