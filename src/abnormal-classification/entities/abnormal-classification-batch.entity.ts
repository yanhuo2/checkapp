import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
} from 'typeorm';

/**
 * AB类异常分类批次表
 * 存储AI一次推理的批次信息,包含思考过程
 */
@Entity('abnormal_classification_batch')
export class AbnormalClassificationBatch {
    @PrimaryGeneratedColumn({ comment: '主键ID' })
    id: number;

    @Column({ name: 'order_id', comment: '订单ID' })
    orderId: number;

    @Column({ name: 'customer_id', comment: '客户ID' })
    customerId: number;

    @Column({
        type: 'enum',
        enum: ['A', 'B'],
        name: 'classification_type',
        comment: '分类类型:A类/B类',
    })
    classificationType: 'A' | 'B';

    @Column({
        type: 'enum',
        enum: ['lab', 'imaging'],
        name: 'exam_category',
        comment: '检查类别:lab-检验/imaging-影像',
    })
    examCategory: 'lab' | 'imaging';

    @Column({
        type: 'text',
        name: 'ai_thinking_process',
        nullable: true,
        comment: 'AI思考过程(用于debug)',
    })
    aiThinkingProcess: string;

    @Column({
        name: 'created_by',
        default: 'system',
        length: 50,
        comment: '创建人',
    })
    createdBy: string;

    @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
    createdAt: Date;

    // 关联明细表 - 使用字符串引用避免循环依赖
    @OneToMany('AbnormalClassificationItem', 'batch', {
        cascade: true,
    })
    items: any[];
}
