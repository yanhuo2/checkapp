import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('user_activity_log')
export class UserActivityLog {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'customer_id', type: 'int', nullable: true, comment: '客户ID' })
    customerId: number;

    @Column({ type: 'varchar', length: 20, nullable: true, comment: '手机号' })
    phone: string;

    @Column({ name: 'action_type', type: 'varchar', length: 50, comment: '行为类型' })
    actionType: string;

    @Column({ type: 'varchar', length: 30, nullable: true, comment: '平台' })
    platform: string;

    @Column({ name: 'page_path', type: 'varchar', length: 255, nullable: true, comment: '页面路径' })
    pagePath: string;

    @Column({ type: 'varchar', length: 255, nullable: true, comment: '来源页面' })
    referrer: string;

    @Column({ name: 'extra_data', type: 'json', nullable: true, comment: '扩展数据' })
    extraData: any;

    @Column({ name: 'action_time', type: 'datetime', default: () => 'CURRENT_TIMESTAMP', comment: '操作时间' })
    actionTime: Date;

    @CreateDateColumn({ name: 'created_at', comment: '记录时间' })
    createdAt: Date;
}
