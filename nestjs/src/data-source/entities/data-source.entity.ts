import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('data_source')
export class DataSourceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  tag: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  api_tenant_id: string;

  @Column({ nullable: true, type: 'text' })
  api_tenant_url: string;

  @Column({ nullable: true })
  api_client_id: string;

  @Column({ nullable: true })
  api_client_secret: string;

  @Column({ nullable: true })
  is_enable: number;

  @Column({ name: 'system_id', type: 'int', nullable: true, select: false })
  system_id: number;
} 
