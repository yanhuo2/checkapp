import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Campus } from '../../campus/entities/campus.entity';

@Entity('Department')
export class Department {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'Name' })
  name: string;

  @Column({ name: 'CampusID' })
  campusId: number;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'CampusID' })
  campus: Campus;
}
