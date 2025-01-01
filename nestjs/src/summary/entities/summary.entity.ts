import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Summary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;
}
