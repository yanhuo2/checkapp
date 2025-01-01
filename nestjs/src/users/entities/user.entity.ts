import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Group } from '../../groups/entities/group.entity';
import { Campus } from '../../campus/entities/campus.entity';
import { Department } from '../../department/entities/department.entity';
import { Position } from '../../position/entities/position.entity';
import { Review } from '../../review/entities/review.entity';

@Entity()
export class User {
  @OneToMany(() => Review, review => review.user)
  reviews: Review[];

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  password: string;

  @Column()
  username: string;

  @Column({ default: 1 })
  enable: number;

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
}
