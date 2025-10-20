import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Group } from '../../groups/entities/group.entity';
import { Campus } from '../../campus/entities/campus.entity';
import { Department } from '../../department/entities/department.entity';
import { StaffPosition } from '../../position/entities/staff-position.entity';
import { Advice } from '../../advice/entities/advice.entity';
import { Prompt } from '../../prompt/entities/prompt.entity';

@Entity('User')
export class User {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Username', length: 50 })
  username: string;

  @Column({ name: 'Password', length: 100 })
  password: string;

  @Column({ name: 'Name', length: 100 })
  name: string;

  @Column({ name: 'Phone', length: 20 })
  phone: string;

  @Column({ name: 'GroupID', nullable: true })
  groupId: number;

  @Column({ name: 'CampusID', nullable: true })
  campusId: number;

  @Column({ name: 'DepartmentID', nullable: true })
  departmentId: number;

  @Column({ name: 'PositionID', nullable: true })
  positionId: number;

  @Column({ name: 'Enable', type: 'tinyint', default: 1 })
  enable: boolean;

  @Column({ name: 'TCCC_USER_ID', length: 100, nullable: true })
  tcccUserId: string;

  @Column({ name: 'can_call_out', type: 'tinyint', default: 0, comment: '是否允许呼出：1-允许 0-不允许' })
  canCallOut: boolean;

  @Column({ name: 'can_receive_call', type: 'tinyint', default: 0, comment: '是否允许呼入：1-允许 0-不允许' })
  canReceiveCall: boolean;

  @ManyToOne(() => Group)
  @JoinColumn({ name: 'GroupID' })
  group: Group;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'CampusID' })
  campus: Campus;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'DepartmentID' })
  department: Department;

  @ManyToOne(() => StaffPosition)
  @JoinColumn({ name: 'PositionID' })
  position: StaffPosition;

  @OneToMany(() => Advice, (advice) => advice.assignUser)
  assignedAdvices: Advice[];

  @OneToMany(() => Advice, (advice) => advice.adviceUser)
  givenAdvices: Advice[];

  @OneToMany(() => Prompt, (prompt) => prompt.user)
  prompts: Prompt[];
}
