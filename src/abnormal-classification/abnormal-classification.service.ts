import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import {
    AbnormalClassificationBatch,
    AbnormalClassificationItem,
} from './entities';
import {
    StatisticsQueryDto,
    UserListQueryDto,
    StatisticsResultDto,
    UserListResultDto,
} from './dto';

/**
 * AB类异常分类服务
 */
@Injectable()
export class AbnormalClassificationService {
    private readonly logger = new Logger(AbnormalClassificationService.name);

    constructor(
        @InjectRepository(AbnormalClassificationBatch)
        private readonly batchRepository: Repository<AbnormalClassificationBatch>,
        @InjectRepository(AbnormalClassificationItem)
        private readonly itemRepository: Repository<AbnormalClassificationItem>,
    ) { }

    /**
     * 保存批次和明细(事务处理)
     */
    async saveBatchWithItems(
        orderId: number,
        customerId: number,
        classificationType: 'A' | 'B',
        examCategory: 'lab' | 'imaging',
        thinkingProcess: string,
        items: Array<{ itemName: string; result: string; reason: string }>,
    ): Promise<AbnormalClassificationBatch> {
        try {
            let batchId: number;

            // 1. 检查是否已存在相同的批次记录
            let batch = await this.batchRepository.findOne({
                where: {
                    orderId,
                    customerId,
                    classificationType,
                    examCategory,
                },
            });

            if (batch) {
                this.logger.log(
                    `批次已存在，将复用该批次: OrderID=${orderId}, Type=${classificationType}, Category=${examCategory}, BatchID=${batch.id}`,
                );
                batchId = batch.id;
            } else {
                // 2. 创建新批次记录
                const newBatch = this.batchRepository.create({
                    orderId,
                    customerId,
                    classificationType,
                    examCategory,
                    aiThinkingProcess: thinkingProcess,
                    createdBy: 'system',
                });
                const savedBatch = await this.batchRepository.save(newBatch);
                batch = savedBatch;
                batchId = savedBatch.id;
                this.logger.log(`创建新批次: BatchID=${batchId}`);
            }

            // 3. 获取该批次下已存在的所有项目名称
            const existingItems = await this.itemRepository.find({
                where: { batchId },
                select: ['itemName'],
            });
            const existingItemNames = new Set(existingItems.map(i => i.itemName));

            // 4. 过滤掉已存在的项目，只插入新项目
            const newItemsToSave = items.filter(item => !existingItemNames.has(item.itemName));

            if (newItemsToSave.length > 0) {
                const itemEntities = newItemsToSave.map((item) =>
                    this.itemRepository.create({
                        batchId: batchId,
                        itemName: item.itemName,
                        result: item.result,
                        reason: item.reason,
                    }),
                );

                await this.itemRepository.save(itemEntities);

                this.logger.log(
                    `保存${classificationType}类${examCategory === 'lab' ? '检验' : '影像'}异常: ` +
                    `新增${newItemsToSave.length}条, 跳过${items.length - newItemsToSave.length}条重复项, 批次ID: ${batchId}`,
                );
            } else {
                this.logger.log(
                    `所有项目均已存在，无新增数据。批次ID: ${batchId}`,
                );
            }

            return batch;
        } catch (error) {
            this.logger.error(
                `保存AB类异常批次失败: ${error.message}`,
                error.stack,
            );
            throw error;
        }
    }

    /**
     * 获取订单的AB类异常明细
     */
    async getOrderAbnormalDetails(orderId: number): Promise<any[]> {
        try {
            const batches = await this.batchRepository.find({
                where: { orderId },
                relations: ['items'],
                order: { createdAt: 'ASC' },
            });

            return batches.map((batch) => ({
                id: batch.id,
                classificationType: batch.classificationType,
                examCategory: batch.examCategory,
                examCategoryName: batch.examCategory === 'lab' ? '检验' : '影像',
                aiThinkingProcess: batch.aiThinkingProcess,
                items: batch.items.map((item) => ({
                    itemName: item.itemName,
                    result: item.result,
                    reason: item.reason,
                })),
            }));
        } catch (error) {
            this.logger.error(
                `查询订单AB类异常明细失败: ${error.message}`,
                error.stack,
            );
            throw error;
        }
    }

    /**
   * 获取统计数据
   */
    async getStatistics(query: StatisticsQueryDto): Promise<StatisticsResultDto> {
        try {
            // 解析时间范围
            const { startDate, endDate } = this.parseTimeRange(query);
            const hospitalId = query.hospitalId;

            this.logger.log(`统计AB类异常: ${startDate.toISOString()} ~ ${endDate.toISOString()}`);

            // 1. 查询总检数量
            const orderQuery = this.batchRepository
                .createQueryBuilder()
                .select('COUNT(DISTINCT o.ID)', 'total')
                .from('orders', 'o')
                .where('o.Order_Time >= :startDate', { startDate })
                .andWhere('o.Order_Time < :endDate', { endDate });

            if (hospitalId) {
                orderQuery.andWhere('o.hospital_id = :hospitalId', { hospitalId });
            }

            const totalResult = await orderQuery.getRawOne();
            const totalOrders = parseInt(totalResult?.total || '0');

            // 2. 查询A类异常数量(去重订单)
            const aTypeQuery = this.batchRepository
                .createQueryBuilder('batch')
                .select('COUNT(DISTINCT batch.order_id)', 'count')
                .innerJoin('orders', 'o', 'o.ID = batch.order_id')
                .where('batch.classification_type = :type', { type: 'A' })
                .andWhere('o.Order_Time >= :startDate', { startDate })
                .andWhere('o.Order_Time < :endDate', { endDate });

            if (hospitalId) {
                aTypeQuery.andWhere('o.hospital_id = :hospitalId', { hospitalId });
            }

            const aTypeResult = await aTypeQuery.getRawOne();
            const aTypeCount = parseInt(aTypeResult?.count || '0');

            // 3. 查询B类异常数量(去重订单)
            const bTypeQuery = this.batchRepository
                .createQueryBuilder('batch')
                .select('COUNT(DISTINCT batch.order_id)', 'count')
                .innerJoin('orders', 'o', 'o.ID = batch.order_id')
                .where('batch.classification_type = :type', { type: 'B' })
                .andWhere('o.Order_Time >= :startDate', { startDate })
                .andWhere('o.Order_Time < :endDate', { endDate });

            if (hospitalId) {
                bTypeQuery.andWhere('o.hospital_id = :hospitalId', { hospitalId });
            }

            const bTypeResult = await bTypeQuery.getRawOne();
            const bTypeCount = parseInt(bTypeResult?.count || '0');

            // 4. 计算百分比
            const aTypePercentage = totalOrders > 0
                ? ((aTypeCount / totalOrders) * 100).toFixed(2)
                : '0.00';
            const bTypePercentage = totalOrders > 0
                ? ((bTypeCount / totalOrders) * 100).toFixed(2)
                : '0.00';

            // 5. 计算随访完成率
            const aFollowupRate = await this.calculateFollowupRate('A', startDate, endDate, hospitalId);
            const bFollowupRate = await this.calculateFollowupRate('B', startDate, endDate, hospitalId);

            // 6. 生成统计周期描述
            const period = this.formatPeriod(query, startDate, endDate);

            return {
                period,
                totalOrders,
                aTypeCount,
                aTypePercentage,
                aFollowupRate,
                bTypeCount,
                bTypePercentage,
                bFollowupRate,
            };
        } catch (error) {
            this.logger.error(`获取统计数据失败: ${error.message}`, error.stack);
            throw error;
        }
    }

    /**
     * 解析时间范围
     */
    private parseTimeRange(query: StatisticsQueryDto): { startDate: Date; endDate: Date } {
        let startDate: Date;
        let endDate: Date;

        switch (query.filterType) {
            case 'month':
                // YYYY-MM格式
                const [year, month] = query.month.split('-').map(Number);
                startDate = new Date(year, month - 1, 1);
                endDate = new Date(year, month, 1);
                break;

            case 'year':
                // YYYY格式
                const y = parseInt(query.year);
                startDate = new Date(y, 0, 1);
                endDate = new Date(y + 1, 0, 1);
                break;

            case 'quarter':
                // 季度
                const qYear = parseInt(query.year);
                const q = query.quarter;
                const qStartMonth = (q - 1) * 3;
                startDate = new Date(qYear, qStartMonth, 1);
                endDate = new Date(qYear, qStartMonth + 3, 1);
                break;

            case 'custom':
                // 自定义日期范围
                startDate = new Date(query.startDate);
                endDate = new Date(query.endDate);
                endDate.setDate(endDate.getDate() + 1); // 包含结束日期当天
                break;

            default:
                throw new Error(`不支持的筛选类型: ${query.filterType}`);
        }

        return { startDate, endDate };
    }

    /**
     * 格式化统计周期描述
     */
    private formatPeriod(query: StatisticsQueryDto, startDate: Date, endDate: Date): string {
        switch (query.filterType) {
            case 'month':
                return query.month;
            case 'year':
                return query.year;
            case 'quarter':
                return `${query.year}Q${query.quarter}`;
            case 'custom':
                return `${query.startDate}至${query.endDate}`;
            default:
                return '';
        }
    }

    /**
   * 获取AB类用户列表
   */
    async getUserList(query: UserListQueryDto): Promise<UserListResultDto> {
        try {
            const { classificationType, startDate, endDate, hospitalId, page = 1, pageSize = 20 } = query;

            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setDate(end.getDate() + 1); // 包含结束日期当天

            // 构建WHERE条件
            let whereConditions = `
                WHERE batch.classification_type = ?
                AND o.Order_Time >= ?
                AND o.Order_Time < ?
            `;
            const params: any[] = [classificationType, start, end];

            if (hospitalId) {
                whereConditions += ` AND o.hospital_id = ?`;
                params.push(hospitalId);
            }

            // 使用原生SQL查询 - 按订单分组，只取每个订单的第一个随访任务
            const sql = `
                SELECT 
                    MAX(batch.id) AS batchId,
                    batch.order_id AS orderId,
                    o.Order_Code AS orderCode,
                    o.Order_Time AS orderTime,
                    batch.customer_id AS customerId,
                    c.Name AS customerName,
                    (
                        SELECT ftd.name 
                        FROM followup_task ft2
                        LEFT JOIN followup_task_dict ftd ON ftd.id = ft2.dict_id
                        WHERE ft2.order_id = batch.order_id
                        ORDER BY ft2.ID ASC
                        LIMIT 1
                    ) AS taskTypeName,
                    (
                        SELECT ft2.status
                        FROM followup_task ft2
                        WHERE ft2.order_id = batch.order_id
                        ORDER BY ft2.ID ASC
                        LIMIT 1
                    ) AS taskStatus,
                    (
                        SELECT u.Name
                        FROM followup_task ft2
                        LEFT JOIN user u ON u.ID = ft2.staff_id
                        WHERE ft2.order_id = batch.order_id
                        ORDER BY ft2.ID ASC
                        LIMIT 1
                    ) AS staffName,
                    (
                        SELECT ft2.ID
                        FROM followup_task ft2
                        WHERE ft2.order_id = batch.order_id
                        ORDER BY ft2.ID ASC
                        LIMIT 1
                    ) AS taskId
                FROM abnormal_classification_batch batch
                INNER JOIN orders o ON o.ID = batch.order_id
                INNER JOIN customer c ON c.ID = batch.customer_id
                ${whereConditions}
                GROUP BY batch.order_id, batch.customer_id, o.Order_Code, o.Order_Time, c.Name
                ORDER BY o.Order_Time DESC
            `;

            // 获取总数
            const countSql = `
                SELECT COUNT(DISTINCT batch.order_id) AS total
                FROM abnormal_classification_batch batch
                INNER JOIN orders o ON o.ID = batch.order_id
                ${whereConditions}
            `;

            const countResult = await this.batchRepository.query(countSql, params);
            const total = parseInt(countResult[0]?.total || '0');

            // 分页查询
            const offset = (page - 1) * pageSize;
            const pagedSql = sql + ` LIMIT ? OFFSET ?`;
            const pagedParams = [...params, pageSize, offset];

            const list = await this.batchRepository.query(pagedSql, pagedParams);

            this.logger.log(
                `查询${classificationType}类用户列表: 共${total}条, 第${page}页, 每页${pageSize}条`
            );

            return {
                list,
                total,
                page,
                pageSize,
            };
        } catch (error) {
            this.logger.error(
                `获取用户列表失败: ${error.message}`,
                error.stack,
            );
            throw error;
        }
    }

    /**
   * 计算随访完成率
   */
    private async calculateFollowupRate(
        classificationType: 'A' | 'B',
        startDate: Date,
        endDate: Date,
        hospitalId?: number,
    ): Promise<string> {
        try {
            // 1. 查找该分类类型对应的所有订单ID
            const orderIdsQuery = this.batchRepository
                .createQueryBuilder('batch')
                .select('DISTINCT batch.order_id', 'orderId')
                .innerJoin('orders', 'o', 'o.ID = batch.order_id')
                .where('batch.classification_type = :type', { type: classificationType })
                .andWhere('o.Order_Time >= :startDate', { startDate })
                .andWhere('o.Order_Time < :endDate', { endDate });

            if (hospitalId) {
                orderIdsQuery.andWhere('o.hospital_id = :hospitalId', { hospitalId });
            }

            const orderIdsResult = await orderIdsQuery.getRawMany();
            const orderIds = orderIdsResult.map(r => r.orderId);

            if (orderIds.length === 0) {
                return '0.00';
            }

            // 2. 查询这些订单对应的所有随访任务
            const tasksQuery = this.batchRepository
                .createQueryBuilder()
                .select('ft.ID', 'id')
                .addSelect('ft.status', 'status')
                .from('followup_task', 'ft')
                .where('ft.order_id IN (:...orderIds)', { orderIds });

            const tasks = await tasksQuery.getRawMany();

            if (tasks.length === 0) {
                return '0.00';
            }

            // 3. 统计完成的任务数
            const totalTasks = tasks.length;
            const completedTasks = tasks.filter(t => t.status === 'completed').length;

            // 4. 计算完成率
            const rate = ((completedTasks / totalTasks) * 100).toFixed(2);

            this.logger.log(
                `${classificationType}类随访完成率: ${completedTasks}/${totalTasks} = ${rate}%`
            );

            return rate;
        } catch (error) {
            this.logger.error(
                `计算${classificationType}类随访完成率失败: ${error.message}`,
                error.stack,
            );
            return '0.00';
        }
    }
}
