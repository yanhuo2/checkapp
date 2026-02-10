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

    @Column({ name: 'action_content', type: 'text', nullable: true, comment: '行为具体内容' })
    actionContent: string;

    @Column({ type: 'tinyint', default: 1, comment: '操作状态: 1成功, 0失败' })
    status: number;

    @Column({ name: 'extra_data', type: 'json', nullable: true, comment: '扩展数据' })
    extraData: any;

    @Column({ type: 'varchar', length: 30, nullable: true, comment: '平台' })
    platform: string;

    @CreateDateColumn({ name: 'created_at', comment: '记录时间' })
    createdAt: Date;
}
