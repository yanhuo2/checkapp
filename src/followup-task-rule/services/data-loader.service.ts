import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { Order } from "../../order/entities/order.entity";
import { Customer } from "../../customer/entities/customer.entity";
import { Summary } from "../../summary/entities/summary.entity";

/**
 * 数据加载器服务
 * 根据数据源配置加载所需数据
 */
@Injectable()
export class DataLoaderService {
  private readonly logger = new Logger(DataLoaderService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>
  ) {}

  /**
   * 为订单同步触发加载数据
   * @param orderId - 订单ID
   * @param dataSourceConfig - 数据源配置
   * @returns 加载的数据上下文
   */
  async loadForOrderSync(orderId: number, dataSourceConfig: any): Promise<any> {
    this.logger.debug(`加载订单 ${orderId} 的数据`);

    try {
      // 加载基础订单数据
      const order = await this.orderRepository.findOne({
        where: { ID: orderId },
      });

      if (!order) {
        throw new Error(`订单 ${orderId} 不存在`);
      }

      // 加载客户数据
      const customer = await this.customerRepository.findOne({
        where: { ID: order.userId },
      });

      // 初始化上下文
      const context: any = {
        order,
        customer,
      };

      // 根据配置加载关联数据
      if (dataSourceConfig?.relations) {
        await this.loadRelations(context, dataSourceConfig.relations, order);
      }

      return context;
    } catch (error) {
      this.logger.error(`加载订单数据失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 为定时任务触发加载数据
   * @param dataSourceConfig - 数据源配置
   * @returns 加载的数据列表
   */
  async loadForScheduled(dataSourceConfig: any): Promise<any[]> {
    this.logger.debug("加载定时任务数据");

    try {
      const { baseEntity, baseAlias, relations, where, limit } =
        dataSourceConfig;

      // 构建基础查询
      let query = this.dataSource
        .getRepository(baseEntity)
        .createQueryBuilder(baseAlias);

      // 添加关联
      if (relations && Array.isArray(relations)) {
        for (const relation of relations) {
          const { entity, alias, joinType, condition } = relation;

          if (joinType === "INNER") {
            query = query.innerJoin(entity, alias, condition);
          } else if (joinType === "LEFT") {
            query = query.leftJoin(entity, alias, condition);
          }

          // 添加select字段
          if (relation.select && Array.isArray(relation.select)) {
            relation.select.forEach((field: string) => {
              query = query.addSelect(`${alias}.${field}`);
            });
          }
        }
      }

      // 添加WHERE条件
      if (where) {
        query = query.where(where);
      }

      // 添加LIMIT
      if (limit) {
        query = query.limit(limit);
      }

      const results = await query.getMany();
      this.logger.debug(`加载到 ${results.length} 条记录`);

      return results;
    } catch (error) {
      this.logger.error(`加载定时任务数据失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 加载关联数据
   */
  private async loadRelations(
    context: any,
    relations: any[],
    order: Order
  ): Promise<void> {
    for (const relation of relations) {
      const { entity, alias } = relation;

      try {
        if (entity === "Summary") {
          // 加载小结数据
          const summaries = await this.loadSummaries(order.ID);
          context.summaries = summaries;
        } else if (entity === "Customer") {
          // 客户数据已在主查询中加载
          continue;
        } else if (relation.aggregate?.enabled) {
          // 处理聚合查询
          const aggregates = await this.loadAggregates(
            order,
            relation.aggregate
          );
          context.aggregates = { ...context.aggregates, ...aggregates };
        }
      } catch (error) {
        this.logger.warn(`加载关联 ${alias} 失败: ${error.message}`);
      }
    }
  }

  /**
   * 加载小结数据
   */
  private async loadSummaries(orderId: number): Promise<any[]> {
    const query = `
      SELECT s.*
      FROM Summary s
      INNER JOIN Order_Summary os ON s.ID = os.SummaryID
      WHERE os.OrderID = ?
    `;

    return this.dataSource.query(query, [orderId]);
  }

  /**
   * 加载聚合数据
   */
  private async loadAggregates(
    order: Order,
    aggregateConfig: any
  ): Promise<any> {
    const aggregates: any = {};

    if (aggregateConfig.functions) {
      for (const [key, func] of Object.entries(aggregateConfig.functions)) {
        try {
          // 简单实现，实际应根据配置动态构建查询
          if (func === "COUNT(oe.ID)") {
            const result = await this.dataSource.query(
              "SELECT COUNT(*) as count FROM Order_Exam WHERE OrderID = ?",
              [order.ID]
            );
            aggregates[key] = result[0]?.count || 0;
          }
        } catch (error) {
          this.logger.warn(`计算聚合 ${key} 失败: ${error.message}`);
          aggregates[key] = null;
        }
      }
    }

    return aggregates;
  }

  /**
   * 执行自定义SQL查询
   */
  async executeQuery(sql: string, parameters?: any[]): Promise<any[]> {
    try {
      return await this.dataSource.query(sql, parameters);
    } catch (error) {
      this.logger.error(`执行查询失败: ${error.message}`);
      throw error;
    }
  }
}
