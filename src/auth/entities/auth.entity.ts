import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('User')
export class Auth {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ name: 'Username' })
  Username: string;

  @Column({ name: 'Password' })
  Password: string;

  // Alias fields for compatibility
  get userName(): string {
    return this.Username;
  }

  set userName(value: string) {
    this.Username = value;
  }

  get password(): string {
    return this.Password;
  }

  set password(value: string) {
    this.Password = value;
  }

  @Column()
  Name: string;

  @Column()
  Phone: string;

  @Column({ nullable: true })
  GroupID: number;

  @Column({ nullable: true })
  CampusID: number;

  @Column({ nullable: true })
  DepartmentID: number;

  @Column({ nullable: true })
  PositionID: number;

  @Column({ default: 1 })
  Enable: number;

  @Column({ name: 'force_change_password', default: 0 })
  force_change_password?: number;

  redirect?: string;
  forceChangePassword?: boolean;
  message?: string;
}
