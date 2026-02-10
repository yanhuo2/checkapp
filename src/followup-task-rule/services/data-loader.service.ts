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
   * @param dataSourceType - 数据源类型（CONFIG 或 SQL）
   * @param rawSql - 原生SQL查询语句（当 dataSourceType 为 SQL 时使用）
   * @returns 加载的数据上下文
   */
  async loadForOrderSync(
    orderId: number,
    dataSourceConfig: any,
    dataSourceType: "CONFIG" | "SQL" = "CONFIG",
    rawSql?: string
  ): Promise<any> {
    this.logger.debug(`加载订单 ${orderId} 的数据，数据源类型: ${dataSourceType}`);

    try {
      // 如果是 SQL 类型，直接执行原生 SQL
      if (dataSourceType === "SQL" && rawSql) {
        return await this.loadWithRawSql(rawSql, { orderId });
      }

      // 以下是原有的 CONFIG 类型逻辑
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

      // 支持 joins 配置（原生 SQL 查询）
      if (dataSourceConfig?.joins && dataSourceConfig?.select) {
        const queryResults = await this.loadWithJoins(
          orderId,
          dataSourceConfig.joins,
          dataSourceConfig.select
        );
        context.queryResults = queryResults;
        this.logger.debug(
          `通过 joins 配置加载到 ${queryResults.length} 条记录`
        );

        // 如果是重大阳性复查规则（isCritical = 1），同时加载普通复查数据
        const isCriticalRecheckRule = dataSourceConfig.joins.some(
          (join: any) => join.on && join.on.includes("isCritical = 1")
        );

        if (isCriticalRecheckRule) {
          const normalRecheckResults =
            await this.loadNormalRecheckData(orderId);
          context.normalRecheckResults = normalRecheckResults;
          this.logger.debug(
            `额外加载普通复查记录: ${normalRecheckResults.length} 条`
          );
        }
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
   * @param dataSourceType - 数据源类型（CONFIG 或 SQL）
   * @param rawSql - 原生SQL查询语句（当 dataSourceType 为 SQL 时使用）
   * @param testTime - 测试时间（可选，用于测试场景）
   * @returns 加载的数据列表
   */
  async loadForScheduled(
    dataSourceConfig: any,
    dataSourceType: "CONFIG" | "SQL" = "CONFIG",
    rawSql?: string,
    testTime?: string
  ): Promise<any[]> {
    this.logger.debug(
      `加载定时任务数据，数据源类型: ${dataSourceType}${testTime ? `，测试时间: ${testTime}` : ""}`
    );

    try {
      // 如果是 SQL 类型，直接执行原生 SQL
      if (dataSourceType === "SQL" && rawSql) {
        const results = await this.loadWithRawSql(rawSql, { testTime });
        return results;
      }

      // 以下是原有的 CONFIG 类型逻辑
      // 支持 baseAlias 或 alias 字段（向后兼容）
      const {
        baseEntity,
        baseAlias,
        alias,
        relations,
        where,
        conditions,
        limit,
        fields,
        timeField,
        timeRange,
        having,
      } = dataSourceConfig;

      const actualAlias = baseAlias || alias || "base";

      // 构建基础查询
      let query = this.dataSource
        .getRepository(baseEntity)
        .createQueryBuilder(actualAlias);

      // 添加基础SELECT字段
      if (fields && Array.isArray(fields)) {
        // 清空默认选择，添加自定义字段
        query = query.select(
          fields.map((field) => {
            // 如果包含聚合函数，直接使用
            if (
              field.includes("COUNT(") ||
              field.includes("SUM(") ||
              field.includes("AVG(")
            ) {
              return field;
            }
            return field;
          })
        );
      }

      // 添加关联
      if (relations && Array.isArray(relations)) {
        for (const relation of relations) {
          const { entity, alias, joinType, condition, aggregate } = relation;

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

          // 添加聚合字段
          if (aggregate) {
            const { type, field: aggField, alias: aggAlias } = aggregate;
            if (type && aggField) {
              query = query.addSelect(
                `${type}(${aggField})`,
                aggAlias || `${alias}_${type.toLowerCase()}`
              );
            }
          }
        }
      }

      // 添加时间范围条件
      if (timeField && timeRange) {
        if (timeRange.type === "yesterday") {
          // 如果提供了测试时间，使用测试时间计算昨天，否则使用当前时间
          const dateExpression = testTime
            ? `DATE_SUB('${testTime}', INTERVAL 1 DAY)`
            : "DATE_SUB(CURDATE(), INTERVAL 1 DAY)";
          query = query.andWhere(
            `DATE(${actualAlias}.${timeField}) = ${dateExpression}`
          );
        } else if (timeRange.type === "custom") {
          if (timeRange.start) {
            // 如果提供了测试时间，替换NOW()为测试时间
            let startExpression = timeRange.start;
            if (testTime) {
              startExpression = startExpression.replace(
                /NOW\(\)/g,
                `'${testTime}'`
              );
              startExpression = startExpression.replace(
                /CURDATE\(\)/g,
                `DATE('${testTime}')`
              );
            }
            query = query.andWhere(
              `${actualAlias}.${timeField} >= ${startExpression}`
            );
          }
          if (timeRange.end) {
            // 如果提供了测试时间，替换NOW()为测试时间
            let endExpression = timeRange.end;
            if (testTime) {
              endExpression = endExpression.replace(
                /NOW\(\)/g,
                `'${testTime}'`
              );
              endExpression = endExpression.replace(
                /CURDATE\(\)/g,
                `DATE('${testTime}')`
              );
            }
            query = query.andWhere(
              `${actualAlias}.${timeField} <= ${endExpression}`
            );
          }
        }
      }

      // 添加WHERE条件
      if (where) {
        query = query.andWhere(where);
      }

      // 添加conditions数组
      if (conditions && Array.isArray(conditions)) {
        conditions.forEach((condition) => {
          query = query.andWhere(condition);
        });
      }

      // 添加GROUP BY（如果有聚合）
      if (relations && relations.some((r) => r.aggregate)) {
        // 根据非聚合字段进行分组
        query = query.groupBy(`${actualAlias}.ID`);
      }

      // 添加HAVING条件
      if (having) {
        query = query.having(having);
      }

      // 添加LIMIT
      if (limit) {
        query = query.limit(limit);
      }

      // 如果有聚合或自定义字段，使用getRawMany，否则使用getMany
      const hasAggregateOrCustomFields =
        (relations && relations.some((r) => r.aggregate)) ||
        (fields && fields.length > 0);

      const results = hasAggregateOrCustomFields
        ? await query.getRawMany()
        : await query.getMany();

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

  /**
   * 使用 joins 配置加载数据（原生 SQL）
   * @param orderId - 订单ID
   * @param joins - JOIN 配置数组
   * @param select - SELECT 字段数组
   * @returns 查询结果
   */
  private async loadWithJoins(
    orderId: number,
    joins: any[],
    select: string[]
  ): Promise<any[]> {
    try {
      // 构建 SELECT 子句
      const selectClause = select.join(", ");

      // 构建 JOIN 子句
      const joinClauses = joins.map((join) => {
        const joinType = join.type || "INNER";
        return `${joinType} JOIN ${join.table} ${join.alias} ON ${join.on}`;
      });

      // 替换 :orderId 占位符
      const joinString = joinClauses
        .join("\n")
        .replace(/:orderId/g, orderId.toString());

      // 构建完整 SQL
      const sql = `
        SELECT ${selectClause}
        FROM Orders o
        ${joinString}
        WHERE o.ID = ${orderId}
      `;

      this.logger.debug(`执行 JOIN 查询:\n${sql}`);

      const results = await this.dataSource.query(sql);
      return results;
    } catch (error) {
      this.logger.error(`使用 joins 配置加载数据失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 加载普通复查数据（用于重大阳性复查任务合并）
   * @param orderId - 订单ID
   * @returns 普通复查记录
   */
  private async loadNormalRecheckData(orderId: number): Promise<any[]> {
    try {
      const query = `
        SELECT 
          s.ID as summaryId,
          s.diagnosisName,
          s.isCritical,
          sr.ID as recheckId,
          sr.months,
          sr.union_name as recheckItems
        FROM Order_Summary os
        LEFT JOIN Summary s ON s.ID = os.SummaryID AND s.isCritical = 0
        LEFT JOIN Summary_Recheck sr ON sr.summary_id = s.ID AND sr.months IS NOT NULL
        WHERE os.OrderID = ?
      `;

      const results = await this.dataSource.query(query, [orderId]);
      this.logger.debug(`加载普通复查记录: ${results.length} 条`);
      return results;
    } catch (error) {
      this.logger.error(`加载普通复查数据失败: ${error.message}`);
      return [];
    }
  }

  /**
   * 使用原生 SQL 加载数据
   * @param rawSql - 原生 SQL 查询语句
   * @param params - 参数对象（用于替换 SQL 中的占位符）
   * @returns 查询结果
   */
  private async loadWithRawSql(
    rawSql: string,
    params: { orderId?: number; testTime?: string } = {}
  ): Promise<any> {
    try {
      this.logger.debug(`执行原生 SQL 查询`);

      // 替换 SQL 中的占位符
      let processedSql = rawSql;

      // 替换 :orderId 占位符
      if (params.orderId) {
        processedSql = processedSql.replace(
          /:orderId/g,
          params.orderId.toString()
        );
      }

      // 替换时间相关的占位符（用于测试场景）
      if (params.testTime) {
        // 替换 NOW() 为测试时间
        processedSql = processedSql.replace(
          /NOW\(\)/gi,
          `'${params.testTime}'`
        );
        // 替换 CURDATE() 为测试日期
        processedSql = processedSql.replace(
          /CURDATE\(\)/gi,
          `DATE('${params.testTime}')`
        );
        // 替换 CURRENT_DATE 为测试日期
        processedSql = processedSql.replace(
          /CURRENT_DATE/gi,
          `DATE('${params.testTime}')`
        );
        // 替换 CURRENT_TIMESTAMP 为测试时间
        processedSql = processedSql.replace(
          /CURRENT_TIMESTAMP/gi,
          `'${params.testTime}'`
        );
      }

      this.logger.debug(`处理后的 SQL:\n${processedSql}`);

      // 执行查询
      const results = await this.dataSource.query(processedSql);

      this.logger.debug(`SQL 查询返回 ${results.length} 条记录`);

      // 对于 ORDER_SYNC 类型，如果返回的是单条记录，包装成上下文对象
      if (params.orderId && results.length > 0) {
        // 假设 SQL 返回的第一条记录包含订单和客户信息
        const firstRow = results[0];
        
        // 尝试从结果中提取客户信息
        const context: any = {
          order: {
            ID: firstRow.Order_ID || firstRow.order_id || params.orderId,
            orderCode: firstRow.Order_Code || firstRow.order_code,
            orderTime: firstRow.Order_Time || firstRow.order_time,
            charge: firstRow.Charge || firstRow.charge,
          },
          customer: {
            ID: firstRow.Customer_ID || firstRow.customer_id,
            name: firstRow.Customer_Name || firstRow.customer_name,
            gender: firstRow.Gender || firstRow.gender,
            birthday: firstRow.Birthday || firstRow.birthday,
            email: firstRow.Email || firstRow.email,
            address: firstRow.Address || firstRow.address,
          },
          // 将所有查询结果也放入上下文，供脚本使用
          queryResults: results,
        };

        return context;
      }

      // 对于 SCHEDULED 类型，直接返回结果数组
      return results;
    } catch (error) {
      this.logger.error(`执行原生 SQL 查询失败: ${error.message}`);
      throw error;
    }
  }
}
