import {
  Injectable,
  BadRequestException,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Connection } from "typeorm";
import { Advice } from "./entities/advice.entity";
import { User } from "../user/entities/user.entity";
import { AdviceModule } from "../advice-module/entities/advice-module.entity";
import { AdviceType } from "../advice-type/entities/advice-type.entity";
import { Customer } from "../customer/entities/customer.entity";
import { Review } from "../review/entities/review.entity";
import { SummaryEntity } from "../data-sync/entities/summary.entity";
import { OrderSummaryEntity } from "../data-sync/entities/order-summary.entity";
import { OpenAI } from "openai";
import { CreateAdviceDto } from "./dto/create-advice.dto";

interface AdviceRow {
  Advice_Type_ID: number;
}

@Injectable()
export class AdviceService {
  private readonly logger = new Logger(AdviceService.name);

  constructor(
    @InjectRepository(Advice)
    private readonly adviceRepository: Repository<Advice>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(AdviceModule)
    private adviceModuleRepository: Repository<AdviceModule>,
    @InjectRepository(AdviceType)
    private adviceTypeRepository: Repository<AdviceType>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(SummaryEntity)
    private summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(OrderSummaryEntity)
    private orderSummaryRepository: Repository<OrderSummaryEntity>,
    private connection: Connection
  ) {}

  async create(createAdviceDto: CreateAdviceDto): Promise<Advice> {
    try {
      // 直接使用原生SQL插入数据
      const result = await this.connection.query(
        `
        INSERT INTO Advice 
        (Customer_ID, Advice_Module_ID, Advice_Type_ID, Advice_Text, 
         service_notes, Assign_User_ID, Advice_User_ID, Enable, AI_Created) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          createAdviceDto.customerId,
          createAdviceDto.adviceModuleId,
          createAdviceDto.adviceTypeId,
          createAdviceDto.adviceText || "",
          createAdviceDto.serviceNotes || null,
          createAdviceDto.assignUserId,
          createAdviceDto.adviceUserId,
          createAdviceDto.enable ? 1 : 0,
          createAdviceDto.aiCreated ? 1 : 0,
        ]
      );

      // 更新客户状态为已邀请
      if (createAdviceDto.customerId) {
        const updateQuery = `
          UPDATE Customer
          SET status = 1
          WHERE ID = ?
        `;
        await this.connection.query(updateQuery, [createAdviceDto.customerId]);
      }

      // 获取新创建的记录
      if (result && result.insertId) {
        const newAdvice = await this.connection.query(
          `
          SELECT * FROM Advice WHERE ID = ?
        `,
          [result.insertId]
        );

        return newAdvice[0];
      }

      throw new Error("Failed to create advice");
    } catch (error) {
      throw new HttpException(
        error.message || "Failed to create advice",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async createOrUpdate(createAdviceDto: CreateAdviceDto): Promise<Advice> {
    try {
      // 检查是否已存在相同的建议记录
      const existingAdvice = await this.connection.query(
        `
        SELECT * FROM Advice 
        WHERE Customer_ID = ? 
        AND Advice_Module_ID = ? 
        AND Advice_Type_ID = ?
      `,
        [
          createAdviceDto.customerId,
          createAdviceDto.adviceModuleId,
          createAdviceDto.adviceTypeId,
        ]
      );

      if (existingAdvice && existingAdvice.length > 0) {
        // 如果存在，则更新记录
        await this.connection.query(
          `
          UPDATE Advice 
          SET 
            Advice_Text = ?,
            service_notes = ?,
            Assign_User_ID = ?,
            Advice_User_ID = ?,
            Enable = ?,
            AI_Created = ?
          WHERE ID = ?
        `,
          [
            createAdviceDto.adviceText || "",
            createAdviceDto.serviceNotes || null,
            createAdviceDto.assignUserId,
            createAdviceDto.adviceUserId,
            createAdviceDto.enable ? 1 : 0,
            createAdviceDto.aiCreated ? 1 : 0,
            existingAdvice[0].ID,
          ]
        );

        // 获取更新后的记录
        const updated = await this.connection.query(
          `
          SELECT * FROM Advice WHERE ID = ?
        `,
          [existingAdvice[0].ID]
        );

        return updated[0];
      } else {
        // 如果不存在，则创建新记录
        return await this.create(createAdviceDto);
      }
    } catch (error) {
      throw new HttpException(
        error.message || "Failed to create or update advice",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  findAll() {
    return this.adviceRepository.find();
  }

  findOne(ID: number) {
    return this.adviceRepository.findOne({ where: { ID } });
  }

  async update(ID: number, advice: Partial<Advice>) {
    const existingAdvice = await this.findOne(ID);
    if (!existingAdvice) {
      return null;
    }
    Object.assign(existingAdvice, advice);
    return this.adviceRepository.save(existingAdvice);
  }

  async remove(ID: number) {
    const advice = await this.findOne(ID);
    if (!advice) {
      return null;
    }
    return this.adviceRepository.remove(advice);
  }

  async updateAdviceText(adviceID: number, adviceText: string) {
    const result = await this.adviceRepository.update(adviceID, {
      adviceText,
      aiCreated: false,
    });
    return result.affected > 0;
  }

  async updateAdviceByCustomerAndType(
    customerId: number,
    adviceTypeID: number,
    adviceText: string
  ) {
    const result = await this.adviceRepository.update(
      { customerId, adviceType: { ID: adviceTypeID } },
      { adviceText }
    );
    return result.affected > 0;
  }

  /**
   * 根据客户ID获取所有建议
   * @param customerId 客户ID
   * @returns 建议列表
   */
  async getByCustomerID(customerId: number): Promise<Advice[]> {
    try {
      // 使用原始SQL查询，避免实体类与数据库表结构不一致的问题
      const advices = await this.connection.query(
        `
        SELECT 
          a.ID, a.Customer_ID as customerId, a.Advice_Module_ID as adviceModuleId, 
          a.Advice_Type_ID as adviceTypeId, a.Advice_Text as adviceText,
          a.service_notes as serviceNotes,
          a.Assign_User_ID as assignUserId, a.Advice_User_ID as adviceUserId,
          a.datetime, a.Enable as enable, a.AI_Created as aiCreated,
          au.Name as assignUserName, adu.Name as adviceUserName,
          am.Name as adviceModuleName, at.Name as adviceTypeName
        FROM Advice a
        LEFT JOIN User au ON a.Assign_User_ID = au.ID
        LEFT JOIN User adu ON a.Advice_User_ID = adu.ID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
        WHERE a.Customer_ID = ?
        ORDER BY a.datetime DESC
      `,
        [customerId]
      );

      return advices.map((a) => ({
        ...a,
        assignUser: { ID: a.assignUserId, Name: a.assignUserName },
        adviceUser: { ID: a.adviceUserId, Name: a.adviceUserName },
        adviceModule: { ID: a.adviceModuleId, Name: a.adviceModuleName },
        adviceType: { ID: a.adviceTypeId, Name: a.adviceTypeName },
      }));
    } catch (error) {
      this.logger.error(
        `Error getting advice by customer ID: ${error.message}`,
        error.stack
      );
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getByAdviceUserID(
    adviceUserId: number,
    startDate?: string,
    endDate?: string
  ): Promise<any[]> {
    try {
      const result = await this.connection.query(
        `
        SELECT DISTINCT
          a.ID as adviceId,
          a.Customer_ID as customerId,
          c.name as customerName,
          c.phone as customerPhone,
          c.gender as customerGender,
          a.Advice_Module_ID as adviceModuleId,
          am.Name as adviceModuleName,
          a.Advice_Text as adviceText,
          a.datetime as createdTime,
          CASE 
            WHEN a.Advice_Text IS NULL OR a.Advice_Text = '' THEN '待处理'
            ELSE '已完成'
          END as status
        FROM Advice a
        LEFT JOIN Customer c ON a.Customer_ID = c.ID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        WHERE a.Advice_User_ID = ?
        AND (? IS NULL OR a.datetime >= ?)
        AND (? IS NULL OR a.datetime <= ?)
        ORDER BY a.datetime DESC
      `,
        [adviceUserId, startDate, startDate, endDate, endDate]
      );

      return result;
    } catch (error) {
      console.error("Error in getByAdviceUserID:", error);
      throw error;
    }
  }

  async updateMultiple(
    updateAdvices: { adviceId: number | string; adviceText: string }[]
  ): Promise<any[]> {
    try {
      const updatePromises = updateAdvices.map(
        async ({ adviceId, adviceText }) => {
          // 使用原生SQL更新，确保Enable字段重置为0（待审核状态）
          await this.connection.query(
            `
          UPDATE Advice 
          SET Advice_Text = ?, AI_Created = 0, Enable = 0
          WHERE ID = ?
        `,
            [adviceText, Number(adviceId)]
          );

          return { adviceId, affected: 1 };
        }
      );

      const results = await Promise.all(updatePromises);
      this.logger.log(`批量更新了 ${results.length} 条建议，状态重置为待审核`);
      return results;
    } catch (error) {
      this.logger.error("批量更新建议时出错:", error);
      throw error;
    }
  }

  async generateAIAdvice(customerID: string | number): Promise<any> {
    try {
      this.logger.log(`开始为客户生成AI建议，客户ID: ${customerID}`);

      // 获取客户信息和相关数据
      const customerInfo = await this.connection.query(
        `
        SELECT 
          c.ID, c.name, c.gender, c.birthday,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) as age
        FROM Customer c
        WHERE c.ID = ?
      `,
        [customerID]
      );

      if (!customerInfo || customerInfo.length === 0) {
        throw new Error(`Customer not found with ID: ${customerID}`);
      }

      // 获取待处理的建议
      const pendingAdvices = await this.connection.query(
        `
        SELECT 
          a.ID, a.Advice_Module_ID, a.Advice_Type_ID,
          am.Name as ModuleName, at.Name as TypeName
        FROM Advice a
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
        WHERE a.Customer_ID = ? AND (a.Advice_Text IS NULL OR a.Advice_Text = '')
      `,
        [customerID]
      );

      const results = [];
      for (const advice of pendingAdvices) {
        // 这里可以添加AI生成逻辑
        const aiText = `基于客户${customerInfo[0].name}的情况，建议进行${advice.TypeName}相关的${advice.ModuleName}管理。`;

        await this.adviceRepository.update(
          { ID: advice.ID },
          { adviceText: aiText, aiCreated: true }
        );

        results.push({
          adviceId: advice.ID,
          generatedText: aiText,
        });
      }

      return {
        success: true,
        customerID,
        generatedAdvices: results,
      };
    } catch (error) {
      this.logger.error("AI建议生成失败:", error);
      throw error;
    }
  }

  async generateAllPendingAdvice(): Promise<any> {
    try {
      this.logger.log("开始生成所有待处理的AI建议");

      // 获取所有有待处理建议的客户
      const customersWithPendingAdvice = await this.connection.query(`
        SELECT DISTINCT a.Customer_ID
        FROM Advice a
        WHERE a.Advice_Text IS NULL OR a.Advice_Text = ''
      `);

      const results = [];
      for (const customer of customersWithPendingAdvice) {
        try {
          const result = await this.generateAIAdvice(customer.Customer_ID);
          results.push(result);
        } catch (error) {
          this.logger.error(
            `为客户 ${customer.Customer_ID} 生成建议失败:`,
            error
          );
          results.push({
            success: false,
            customerID: customer.Customer_ID,
            error: error.message,
          });
        }
      }

      return {
        success: true,
        totalCustomers: customersWithPendingAdvice.length,
        results,
      };
    } catch (error) {
      this.logger.error("批量生成AI建议失败:", error);
      throw error;
    }
  }

  async getAdviceHistory(adviceId: string): Promise<any[]> {
    try {
      const result = await this.connection.query(
        `
        SELECT 
          el.ID,
          el.Advice_Text as adviceText,
          el.Submit_Time as submitTime,
          el.Is_AI_Generated as isAiGenerated,
          u.Name as submitUserName
        FROM Advice_Edit_Log el
        LEFT JOIN User u ON el.Submit_User_ID = u.ID
        WHERE el.Advice_ID = ?
        ORDER BY el.Submit_Time DESC
      `,
        [adviceId]
      );

      return result;
    } catch (error) {
      this.logger.error("获取建议历史失败:", error);
      throw error;
    }
  }

  async getAllAdviceHistory(): Promise<any[]> {
    try {
      const result = await this.connection.query(`
        SELECT 
          el.ID,
          el.Advice_ID as adviceId,
          el.Advice_Text as adviceText,
          el.Submit_Time as submitTime,
          el.Is_AI_Generated as isAiGenerated,
          u.Name as submitUserName,
          c.name as customerName,
          am.Name as adviceModuleName,
          at.Name as adviceTypeName
        FROM Advice_Edit_Log el
        LEFT JOIN User u ON el.Submit_User_ID = u.ID
        LEFT JOIN Advice a ON el.Advice_ID = a.ID
        LEFT JOIN Customer c ON a.Customer_ID = c.ID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
        ORDER BY el.Submit_Time DESC
      `);

      return result;
    } catch (error) {
      this.logger.error("获取所有建议历史失败:", error);
      throw error;
    }
  }

  async updateByCustomerID(
    customerId: string | number,
    adviceData: any[]
  ): Promise<void> {
    try {
      this.logger.log(`开始更新客户 ${customerId} 的建议数据`);

      for (const advice of adviceData) {
        // 使用原生SQL查询检查是否存在记录
        const existing = await this.connection.query(
          `
          SELECT * FROM Advice 
          WHERE Customer_ID = ? 
          AND Advice_Module_ID = ? 
          AND Advice_Type_ID = ?
        `,
          [Number(customerId), advice.adviceModuleId, advice.adviceTypeId]
        );

        if (existing && existing.length > 0) {
          // 使用原生SQL更新记录
          await this.connection.query(
            `
            UPDATE Advice 
            SET 
              Advice_Text = ?,
              service_notes = ?,
              Assign_User_ID = ?,
              Advice_User_ID = ?,
              Enable = ?,
              AI_Created = ?
            WHERE ID = ?
          `,
            [
              advice.adviceText || "",
              advice.serviceNotes || null,
              advice.assignUserId,
              advice.adviceUserId,
              advice.enable ? 1 : 0,
              advice.aiCreated ? 1 : 0,
              existing[0].ID,
            ]
          );
        } else {
          // 使用原生SQL插入记录
          await this.connection.query(
            `
            INSERT INTO Advice 
            (Customer_ID, Advice_Module_ID, Advice_Type_ID, Advice_Text, 
             service_notes, Assign_User_ID, Advice_User_ID, Enable, AI_Created) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
            [
              Number(customerId),
              advice.adviceModuleId,
              advice.adviceTypeId,
              advice.adviceText || "",
              advice.serviceNotes || null,
              advice.assignUserId,
              advice.adviceUserId,
              advice.enable ? 1 : 0,
              advice.aiCreated ? 1 : 0,
            ]
          );
        }
      }

      this.logger.log(`客户 ${customerId} 的建议数据更新完成`);
    } catch (error) {
      this.logger.error(`更新客户 ${customerId} 建议数据失败:`, error);
      throw error;
    }
  }

  async getLatestAdviceLog(customerId: string): Promise<any> {
    try {
      const result = await this.connection.query(
        `
        SELECT 
          a.ID as adviceId,
          a.Advice_Text as adviceText,
          a.datetime as latestUpdate,
          c.name as customerName,
          am.Name as adviceModuleName
        FROM Advice a
        LEFT JOIN Customer c ON a.Customer_ID = c.ID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        WHERE a.Customer_ID = ?
        ORDER BY a.datetime DESC
        LIMIT 1
      `,
        [customerId]
      );

      return result.length > 0 ? result[0] : null;
    } catch (error) {
      this.logger.error("获取最新建议日志失败:", error);
      throw error;
    }
  }

  // 根据客户编号获取建议
  async getByCustomerNumber(customerNumber: string): Promise<Advice[]> {
    try {
      const customer = await this.customerRepository.findOne({
        where: { customerNumber: customerNumber },
      });

      if (!customer) {
        throw new HttpException("Customer not found", HttpStatus.NOT_FOUND);
      }

      return await this.getByCustomerID(customer.ID);
    } catch (error) {
      this.logger.error(
        `Error getting advice by customer number: ${error.message}`,
        error.stack
      );
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 审核通过建议
  async approveAdvice(adviceId: number, userId: number): Promise<void> {
    try {
      this.logger.log(`用户 ${userId} 审核通过建议 ${adviceId}`);

      // 检查建议是否存在
      const advice = await this.connection.query(
        `
        SELECT * FROM Advice WHERE ID = ?
      `,
        [adviceId]
      );

      if (!advice || advice.length === 0) {
        throw new HttpException("建议不存在", HttpStatus.NOT_FOUND);
      }

      // 检查当前用户是否是该建议的负责医生
      if (advice[0].Advice_User_ID !== userId) {
        throw new HttpException(
          "只有负责医生可以审核该建议",
          HttpStatus.FORBIDDEN
        );
      }

      // 更新建议状态为已审核
      await this.connection.query(
        `
        UPDATE Advice 
        SET Enable = 1
        WHERE ID = ?
      `,
        [adviceId]
      );

      this.logger.log(`建议 ${adviceId} 审核通过`);
    } catch (error) {
      this.logger.error(`审核建议失败: ${error.message}`, error.stack);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 退回建议修改
  async rejectAdvice(
    adviceId: number,
    userId: number,
    reason?: string
  ): Promise<void> {
    try {
      this.logger.log(
        `用户 ${userId} 退回建议 ${adviceId} 修改，原因: ${reason || "无"}`
      );

      // 检查建议是否存在
      const advice = await this.connection.query(
        `
        SELECT * FROM Advice WHERE ID = ?
      `,
        [adviceId]
      );

      if (!advice || advice.length === 0) {
        throw new HttpException("建议不存在", HttpStatus.NOT_FOUND);
      }

      // 检查当前用户是否是该建议的负责医生
      if (advice[0].Advice_User_ID !== userId) {
        throw new HttpException(
          "只有负责医生可以退回该建议",
          HttpStatus.FORBIDDEN
        );
      }

      // 更新建议状态为待审核（保持Enable=0）
      await this.connection.query(
        `
        UPDATE Advice 
        SET Enable = 0
        WHERE ID = ?
      `,
        [adviceId]
      );

      // 可以在这里添加退回原因的记录逻辑
      if (reason) {
        // 记录退回原因到日志表或其他地方
        this.logger.log(`建议 ${adviceId} 退回原因: ${reason}`);
      }

      this.logger.log(`建议 ${adviceId} 已退回修改`);
    } catch (error) {
      this.logger.error(`退回建议失败: ${error.message}`, error.stack);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 获取客户建议的审核状态
  async getApprovalStatus(customerId: number): Promise<any> {
    try {
      const advices = await this.connection.query(
        `
        SELECT 
          a.ID,
          a.Advice_Type_ID as adviceTypeId,
          a.Enable as enable,
          at.Name as adviceTypeName,
          au.Name as adviceUserName,
          a.Advice_User_ID as adviceUserId
        FROM Advice a
        LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
        LEFT JOIN User au ON a.Advice_User_ID = au.ID
        WHERE a.Customer_ID = ?
        ORDER BY a.Advice_Type_ID
      `,
        [customerId]
      );

      return advices.map((advice) => ({
        adviceId: advice.ID,
        adviceTypeId: advice.adviceTypeId,
        adviceTypeName: advice.adviceTypeName,
        enable: advice.enable,
        status: advice.enable ? "approved" : "pending",
        statusText: advice.enable ? "已审核" : "待审核",
        adviceUserId: advice.adviceUserId,
        adviceUserName: advice.adviceUserName,
      }));
    } catch (error) {
      this.logger.error(`获取审核状态失败: ${error.message}`, error.stack);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
