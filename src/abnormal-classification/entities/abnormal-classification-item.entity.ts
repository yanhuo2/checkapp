import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

/**
 * AB类异常分类项目明细表
 * 存储每个异常项目的详细信息
 */
@Entity('abnormal_classification_item')
export class AbnormalClassificationItem {
    @PrimaryGeneratedColumn({ comment: '主键ID' })
    id: number;

    @Column({ name: 'batch_id', comment: '关联批次表ID' })
    batchId: number;

    @Column({ name: 'item_name', length: 255, comment: '检查项目名称' })
    itemName: string;

    @Column({ type: 'text', comment: '检查结果' })
    result: string;

    @Column({ type: 'text', comment: '分类原因' })
    reason: string;

    @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
    createdAt: Date;

    // 关联批次表 - 使用字符串引用避免循环依赖
    @ManyToOne('AbnormalClassificationBatch', 'items', {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'batch_id' })
    batch: any;
}
