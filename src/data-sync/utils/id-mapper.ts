/**
 * 用于处理外部ID与内部ID映射的辅助函数
 */

import { QueryRunner } from 'typeorm';
import { Logger } from '@nestjs/common';

/**
 * 映射工具类，用于处理同步过程中的ID转换
 */
export class IdMapper {
  private readonly logger = new Logger(IdMapper.name);
  private readonly idMapping: Map<string, Map<string, number>> = new Map();

  constructor(private readonly queryRunner: QueryRunner) {
    // 初始化映射表
    this.idMapping.set('orders', new Map<string, number>());
    this.idMapping.set('exams', new Map<string, number>());
    this.idMapping.set('reviews', new Map<string, number>());
    this.idMapping.set('summaries', new Map<string, number>());
  }

  /**
   * 获取外部订单ID对应的内部ID
   * @param externalOrderId 外部系统的订单ID
   * @returns 内部系统的订单ID，如果不存在则返回null
   */
  async getOrderInternalId(externalOrderId: string): Promise<number | null> {
    // 先查看缓存
    if (this.idMapping.get('orders').has(externalOrderId)) {
      return this.idMapping.get('orders').get(externalOrderId);
    }

    // 查询数据库 - 使用Order_Code查找，因为数据库中不存在OrderID列
    try {
      const result = await this.queryRunner.query(
        `SELECT ID FROM Orders WHERE Order_Code = ? LIMIT 1`,
        [externalOrderId]
      );

      if (result && result.length > 0) {
        const internalId = result[0].ID;
        // 缓存查询结果
        this.idMapping.get('orders').set(externalOrderId, internalId);
        return internalId;
      } else {
        console.log(`未找到外部订单ID ${externalOrderId} 对应的内部ID`);
      }
    } catch (error) {
      this.logger.error(`获取订单内部ID失败: ${error.message}`);
      console.log(`SQL错误详情: ${JSON.stringify(error, null, 2)}`);
    }

    return null;
  }

  /**
   * 获取外部检查项目ID对应的内部ID
   * @param externalExamId 外部系统的检查项目ID
   * @returns 内部系统的检查项目ID，如果不存在则返回null
   */
  async getExamInternalId(externalExamId: string): Promise<number | null> {
    // 先查看缓存
    if (this.idMapping.get('exams').has(externalExamId)) {
      return this.idMapping.get('exams').get(externalExamId);
    }

    // 查询数据库
    try {
      const result = await this.queryRunner.query(
        `SELECT ID FROM Exam WHERE Exam_ID = ? LIMIT 1`,
        [externalExamId]
      );

      if (result && result.length > 0) {
        const internalId = result[0].ID;
        // 缓存查询结果
        this.idMapping.get('exams').set(externalExamId, internalId);
        return internalId;
      }
    } catch (error) {
      this.logger.error(`获取检查项目内部ID失败: ${error.message}`);
    }

    return null;
  }

  /**
   * 获取外部报告ID对应的内部ID
   * @param externalReviewId 外部系统的报告ID
   * @returns 内部系统的报告ID，如果不存在则返回null
   */
  async getReviewInternalId(externalReviewId: string): Promise<number | null> {
    // 先查看缓存
    if (this.idMapping.get('reviews').has(externalReviewId)) {
      return this.idMapping.get('reviews').get(externalReviewId);
    }

    // 查询数据库
    try {
      const result = await this.queryRunner.query(
        `SELECT ID FROM Review WHERE reviewId = ? LIMIT 1`,
        [externalReviewId]
      );

      if (result && result.length > 0) {
        const internalId = result[0].ID;
        // 缓存查询结果
        this.idMapping.get('reviews').set(externalReviewId, internalId);
        return internalId;
      }
    } catch (error) {
      this.logger.error(`获取报告内部ID失败: ${error.message}`);
    }

    return null;
  }

  /**
   * 获取外部总结ID对应的内部ID
   * @param externalSummaryId 外部系统的总结ID
   * @returns 内部系统的总结ID，如果不存在则返回null
   */
  async getSummaryInternalId(externalSummaryId: string): Promise<number | null> {
    // 先查看缓存
    if (this.idMapping.get('summaries').has(externalSummaryId)) {
      return this.idMapping.get('summaries').get(externalSummaryId);
    }

    // 查询数据库
    try {
      const result = await this.queryRunner.query(
        `SELECT ID FROM Summary WHERE summaryId = ? LIMIT 1`,
        [externalSummaryId]
      );

      if (result && result.length > 0) {
        const internalId = result[0].ID;
        // 缓存查询结果
        this.idMapping.get('summaries').set(externalSummaryId, internalId);
        return internalId;
      }
    } catch (error) {
      this.logger.error(`获取总结内部ID失败: ${error.message}`);
    }

    return null;
  }

  /**
   * 创建订单与检查项目的关联关系
   * @param externalOrderId 外部订单ID
   * @param externalExamId 外部检查项目ID
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId 接口ID
   */
  async createOrderExamRelation(
    externalOrderId: string,
    externalExamId: string,
    hospitalId: number,
    systemId: number,
    apiId: number
  ): Promise<boolean> {
    try {
      // 获取内部ID
      const internalOrderId = await this.getOrderInternalId(externalOrderId);
      const internalExamId = await this.getExamInternalId(externalExamId);

      if (!internalOrderId || !internalExamId) {
        this.logger.warn(`缺少内部ID，无法创建关联: orderInternalId=${internalOrderId}, examInternalId=${internalExamId}`);
        return false;
      }

      // 检查关联是否已存在
      const existingRelation = await this.queryRunner.query(
        `SELECT * FROM Order_Exam WHERE OrderID = ? AND ExamID = ? LIMIT 1`,
        [internalOrderId, internalExamId]
      );

      if (existingRelation && existingRelation.length > 0) {
        this.logger.log(`订单-检查项目关联已存在: ${internalOrderId} -> ${internalExamId}`);
        return true;
      }

      // 创建关联 - 使用内部ID(int)
      await this.queryRunner.query(
        `INSERT INTO Order_Exam (OrderID, ExamID, hospital_id, system_id, api_id) VALUES (?, ?, ?, ?, ?)`,
        [internalOrderId, internalExamId, hospitalId, systemId, apiId]
      );

      this.logger.log(`创建订单-检查项目关联成功: ${internalOrderId} -> ${internalExamId}`);
      return true;
    } catch (error) {
      this.logger.error(`创建订单-检查项目关联失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 创建订单与报告的关联关系
   * @param externalOrderId 外部订单ID
   * @param externalReviewId 外部报告ID
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId 接口ID
   */
  async createOrderReviewRelation(
    externalOrderId: string,
    externalReviewId: string,
    hospitalId: number,
    systemId: number,
    apiId: number
  ): Promise<boolean> {
    try {
      // 获取内部ID
      const internalOrderId = await this.getOrderInternalId(externalOrderId);
      const internalReviewId = await this.getReviewInternalId(externalReviewId);

      if (!internalOrderId || !internalReviewId) {
        this.logger.warn(`缺少内部ID，无法创建关联: orderInternalId=${internalOrderId}, reviewInternalId=${internalReviewId}`);
        return false;
      }

      // 检查关联是否已存在
      const existingRelation = await this.queryRunner.query(
        `SELECT * FROM Order_Review WHERE OrderID = ? AND ReviewID = ? LIMIT 1`,
        [internalOrderId, internalReviewId]
      );

      if (existingRelation && existingRelation.length > 0) {
        this.logger.log(`订单-报告关联已存在: ${internalOrderId} -> ${internalReviewId}`);
        return true;
      }

      // 创建关联 - 使用内部ID(int)而不是外部ID(string)
      await this.queryRunner.query(
        `INSERT INTO Order_Review (OrderID, ReviewID, hospital_id, system_id, api_id) VALUES (?, ?, ?, ?, ?)`,
        [internalOrderId, internalReviewId, hospitalId, systemId, apiId]
      );

      this.logger.log(`创建订单-报告关联成功: ${internalOrderId} -> ${internalReviewId}`);
      return true;
    } catch (error) {
      this.logger.error(`创建订单-报告关联失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 创建订单与总结的关联关系
   * @param externalOrderId 外部订单ID
   * @param externalSummaryId 外部总结ID
   * @param hospitalId 医院ID
   * @param systemId 系统ID
   * @param apiId 接口ID
   */
  async createOrderSummaryRelation(
    externalOrderId: string,
    externalSummaryId: string,
    hospitalId: number,
    systemId: number,
    apiId: number
  ): Promise<boolean> {
    try {
      // 获取内部ID
      const internalOrderId = await this.getOrderInternalId(externalOrderId);
      const internalSummaryId = await this.getSummaryInternalId(externalSummaryId);

      if (!internalOrderId || !internalSummaryId) {
        this.logger.warn(`缺少内部ID，无法创建关联: orderInternalId=${internalOrderId}, summaryInternalId=${internalSummaryId}`);
        return false;
      }

      // 检查关联是否已存在
      const existingRelation = await this.queryRunner.query(
        `SELECT * FROM Order_Summary WHERE OrderID = ? AND SummaryID = ? LIMIT 1`,
        [internalOrderId, internalSummaryId]
      );

      if (existingRelation && existingRelation.length > 0) {
        this.logger.log(`订单-总结关联已存在: ${internalOrderId} -> ${internalSummaryId}`);
        return true;
      }

      // 创建关联 - 使用内部ID(int)而不是外部ID(string)
      await this.queryRunner.query(
        `INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id) VALUES (?, ?, ?, ?, ?)`,
        [internalOrderId, internalSummaryId, hospitalId, systemId, apiId]
      );

      this.logger.log(`创建订单-总结关联成功: ${internalOrderId} -> ${internalSummaryId}`);
      return true;
    } catch (error) {
      this.logger.error(`创建订单-总结关联失败: ${error.message}`);
      return false;
    }
  }
} 