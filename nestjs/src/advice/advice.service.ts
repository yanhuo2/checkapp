import { Injectable, BadRequestException, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';
import { OpenAI } from 'openai';
import { CreateAdviceDto } from './dto/create-advice.dto';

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
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(SummaryEntity)
    private summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(OrderSummaryEntity)
    private orderSummaryRepository: Repository<OrderSummaryEntity>,
    private connection: Connection,
  ) {}

  async create(createAdviceDto: CreateAdviceDto): Promise<Advice> {
    try {
      const advice = this.adviceRepository.create(createAdviceDto);

      // 获取订单对应的用户信息
      const orderQuery = `
        SELECT o.ID as order_id, o.Customer_ID as customer_id 
        FROM Orders o
        WHERE o.OrderID = ?
      `;
      const orderResult = await this.adviceRepository.query(orderQuery, [
        createAdviceDto.orderId,
      ]);

      if (orderResult && orderResult.length > 0) {
        // 设置正确的订单ID关联
        advice.orderId = orderResult[0].order_id;

        // 更新用户状态为已邀请
        const updateQuery = `
          UPDATE Customer
          SET status = 1
          WHERE ID = ?
        `;
        await this.adviceRepository.query(updateQuery, [
          orderResult[0].customer_id,
        ]);
      }

      return await this.adviceRepository.save(advice);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to create advice',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createOrUpdate(createAdviceDto: CreateAdviceDto): Promise<Advice> {
    try {
      // 检查是否已存在相同的建议记录
      const existingAdvice = await this.adviceRepository.findOne({
        where: {
          orderId: createAdviceDto.orderId,
          adviceModuleId: createAdviceDto.adviceModuleId,
          adviceTypeId: createAdviceDto.adviceTypeId,
        },
      });

      if (existingAdvice) {
        // 如果存在，则更新记录
        Object.assign(existingAdvice, createAdviceDto);
        return await this.adviceRepository.save(existingAdvice);
      } else {
        // 如果不存在，则创建新记录
        return await this.create(createAdviceDto);
      }
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to create or update advice',
        HttpStatus.INTERNAL_SERVER_ERROR,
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

  async updateAdviceByOrderAndType(
    orderId: number,
    adviceTypeID: number,
    adviceText: string,
  ) {
    const result = await this.adviceRepository.update(
      { orderId, adviceType: { ID: adviceTypeID } },
      { adviceText },
    );
    return result.affected > 0;
  }

  /**
   * 根据订单ID获取所有建议
   * @param orderId 订单ID
   * @returns 建议列表
   */
  async getByOrderID(orderId: string | number): Promise<any[]> {
    try {
      this.logger.log(`执行getByOrderID查询，参数orderId: ${orderId}，类型: ${typeof orderId}`);
      
      // 确保orderId是字符串以支持数据库比较
      const orderIdStr = String(orderId);
      
      // 添加更详细的日志
      this.logger.log(`开始查询建议数据，OrderID: ${orderIdStr}`);
      
      const result = await this.adviceRepository.query(`
      SELECT DISTINCT
        a.ID,
        a.OrderID,
        a.Advice_Module_ID,
        a.Advice_Type_ID,
        a.Advice_Text,
        a.Assign_User_ID,
        a.Advice_User_ID,
        am.Name AS AdviceModuleName,
        at.Name AS AdviceTypeName,
        au.Name AS AssignUserName,
        adu.Name AS AdviceUserName,
        r.ReportURL
      FROM Advice a
      LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
      LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
      LEFT JOIN User au ON a.Assign_User_ID = au.ID
      LEFT JOIN User adu ON a.Advice_User_ID = adu.ID
      LEFT JOIN (
        SELECT DISTINCT or_r.OrderID, rev.ReportURL 
        FROM Order_Review or_r
        JOIN Review rev ON or_r.ReviewID = rev.reviewId
        WHERE or_r.OrderID = ?
      ) r ON a.OrderID = r.OrderID
      WHERE a.OrderID = ?
    `, [orderIdStr, orderIdStr]);

      this.logger.log(`查询结果条数: ${result ? result.length : 0}`);
      if (result && result.length > 0) {
        this.logger.log(`第一条记录: ${JSON.stringify(result[0])}`);
      } else {
        this.logger.warn(`未找到OrderID为 ${orderIdStr} 的建议数据，检查是否存在与管理模块关联的建议`);
        
        // 查询数据库中是否存在这个订单的记录
        const orderExists = await this.connection.query(`
          SELECT ID, OrderID FROM Orders WHERE ID = ? OR OrderID = ?
        `, [orderIdStr, orderIdStr]);
        
        this.logger.log(`订单查询结果: ${JSON.stringify(orderExists)}`);
        
        if (orderExists && orderExists.length > 0) {
          this.logger.log(`订单存在，ID: ${orderExists[0].ID}, OrderID: ${orderExists[0].OrderID}`);
          
          // 查询Advice表中是否存在该订单ID的记录
          const adviceExists = await this.connection.query(`
            SELECT ID, OrderID, Advice_Module_ID, Advice_Type_ID FROM Advice WHERE OrderID = ?
          `, [orderExists[0].ID]);
          
          this.logger.log(`建议查询结果: ${JSON.stringify(adviceExists)}`);
          
          // 如果没有建议记录，添加日志
          if (!adviceExists || adviceExists.length === 0) {
            this.logger.warn(`订单 ${orderExists[0].ID} 没有关联的建议记录`);
          }
        } else {
          this.logger.warn(`未找到ID或OrderID为 ${orderIdStr} 的订单`);
        }
      }

      const baseUrl = process.env.REPORT_BASE_URL || 'https://wx-agent.medicheck.com.cn/ygxrmyy/data/';
      return result.map(row => {
        // 检查报告URL是否已经包含baseUrl或http前缀
        let reportUrl = null;
        if (row.ReportURL) {
          if (row.ReportURL.startsWith('http://') || row.ReportURL.startsWith('https://')) {
            reportUrl = row.ReportURL;
          } else {
            reportUrl = `${baseUrl}${row.ReportURL}`;
          }
        }
        
        return {
          id: row.ID,
          orderID: row.OrderID,
          adviceModuleId: row.Advice_Module_ID,
          adviceModuleName: row.AdviceModuleName,
          adviceTypeId: row.Advice_Type_ID,
          adviceTypeName: row.AdviceTypeName,
          adviceText: row.Advice_Text,
          assignUserId: row.Assign_User_ID,
          assignUserName: row.AssignUserName,
          adviceUserId: row.Advice_User_ID,
          adviceUserName: row.AdviceUserName,
          reportUrl: reportUrl
        };
      });
    } catch (error) {
      this.logger.error(`执行查询失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getByAdviceUserID(
    adviceUserId: number,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> {
    try {
      const result = await this.connection.query(
        `
        WITH DiagnosisNames AS (
          SELECT 
            o.OrderID,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
          FROM Orders o
          LEFT JOIN Order_Summary os ON o.OrderID = os.OrderID
          JOIN Summary s ON os.SummaryID = s.summaryID
          GROUP BY o.OrderID
        )
        SELECT DISTINCT
          o.OrderID as orderId,
          o.Order_Time as orderTimeRaw,
          DATE_FORMAT(o.Order_Time, '%Y-%m-%d %H:%i:%s') as orderTime,
          c.name as customerName,
          c.phone as customerPhone,
          c.gender as customerGender,
          a.Advice_Module_ID as adviceModuleId,
          am.name as adviceModuleName,
          d.diagnosisNames,
          CASE 
            WHEN a.Advice_Text IS NULL OR a.Advice_Text = '' THEN '待处理'
            ELSE '已完成'
          END as status
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.customer_id
        LEFT JOIN Advice a ON o.OrderID = a.OrderID
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
        LEFT JOIN DiagnosisNames d ON o.OrderID = d.OrderID
        WHERE a.Advice_User_ID = ?
        AND (? IS NULL OR o.Order_Time >= ?)
        AND (? IS NULL OR o.Order_Time <= ?)
        ORDER BY o.Order_Time DESC
      `,
        [adviceUserId, startDate, startDate, endDate, endDate],
      );

      return result;
    } catch (error) {
      console.error('Error in getByAdviceUserID:', error);
      throw error;
    }
  }

  async updateMultiple(
    updateAdvices: { adviceId: number | string; adviceText: string }[],
  ): Promise<any[]> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const results = [];
      for (const advice of updateAdvices) {
        // 确保 adviceId 是数字类型
        const adviceId =
          typeof advice.adviceId === 'string'
            ? parseInt(advice.adviceId, 10)
            : advice.adviceId;

        console.log('Updating advice:', {
          adviceId,
          adviceText: advice.adviceText,
        });

        const result = await this.adviceRepository.update(adviceId, {
          adviceText: advice.adviceText,
        });

        console.log('Update result:', result);

        if (result.affected > 0) {
          const updatedAdvice = await this.adviceRepository.findOne({
            where: { ID: adviceId },
            relations: [
              'adviceModule',
              'adviceType',
              'assignUser',
              'adviceUser',
            ],
          });
          results.push(updatedAdvice);
        } else {
          console.log(`No advice found with ID: ${adviceId}`);
        }
      }

      await queryRunner.commitTransaction();
      return results;
    } catch (error) {
      console.error('Error updating advices:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async generateAIAdvice(orderID: string | number): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log('Starting AI advice generation for order:', orderID);

      // Get advice prompts from the database
      const advicePrompts = await this.connection.query(
        `
        SELECT
          COALESCE(p.UserID, 1) AS prompt_userID,
          a.Advice_Module_ID AS prompt_advice_module_id,
          a.Advice_Type_ID AS prompt_advice_type_id,
          COALESCE(p.Prompt, (
            SELECT Prompt 
            FROM Prompt 
            WHERE UserID = 1 
            AND Advice_Module_ID = a.Advice_Module_ID 
            AND Advice_Type_ID = a.Advice_Type_ID 
            LIMIT 1
          )) AS prompt_text,
          a.ID as AdviceID,
          a.Advice_Text,
          a.datetime,
          a.Enable,
          a.AI_Created,
          a.OrderID,
          a.Assign_User_ID,
          a.Advice_User_ID
        FROM Advice a
        LEFT JOIN Prompt p ON p.UserID = a.Advice_User_ID 
          AND p.Advice_Module_ID = a.Advice_Module_ID 
          AND p.Advice_Type_ID = a.Advice_Type_ID
        WHERE a.OrderID = ?
          AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
      `,
        [orderID],
      );

      console.log('Found advice prompts:', advicePrompts);

      if (!advicePrompts || advicePrompts.length === 0) {
        return {
          code: 200,
          message: 'No pending advice found for this order',
          data: [],
        };
      }

      // Get review and summaries in a single query
      const summaryData = await this.connection.query(`
        SELECT DISTINCT 
          GROUP_CONCAT(s.diagnosisName) as diagnosisNames,
          GROUP_CONCAT(s.summaryAdvise) as summaryAdvises,
          GROUP_CONCAT(s.consultAdvise) as consultAdvises
        FROM Order_Summary os
        JOIN Summary s ON os.SummaryID = s.summaryID
        WHERE os.OrderID = ?
      `, [orderID]);

      console.log('Summary data:', summaryData);

      if (
        !summaryData ||
        summaryData.length === 0 ||
        !summaryData[0].diagnosisNames
      ) {
        throw new Error('No summary data found for this order');
      }

      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      });

      const results = [];

      // Generate advice for each prompt
      for (const prompt of advicePrompts) {
        try {
          console.log('Generating advice for prompt:', prompt.AdviceID);

          // 构建更详细的提示内容
          const userContent = `
诊断结果：${summaryData[0].diagnosisNames}
总检建议：${summaryData[0].summaryAdvises}
就医建议：${summaryData[0].consultAdvises}
`;

          const response = await openai.chat.completions.create({
            model: 'qwen-plus',
            temperature: 0.1,
            messages: [
              { role: 'system', content: prompt.prompt_text },
              { role: 'user', content: userContent },
            ],
          });

          const adviceText = response.choices[0].message.content;
          console.log('Generated advice text:', adviceText);

          // Update the advice in the database
          await this.updateAdviceText(prompt.AdviceID, adviceText);

          results.push({
            adviceID: prompt.AdviceID,
            adviceText,
            moduleID: prompt.prompt_advice_module_id,
            typeID: prompt.prompt_advice_type_id,
          });
        } catch (error) {
          console.error(
            `Error generating advice for prompt ${prompt.AdviceID}:`,
            error,
          );
          throw error;
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: 'AI advice generated successfully',
        data: results,
      };
    } catch (error) {
      console.error('Error in generateAIAdvice:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async generateAllPendingAdvice(): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log('Starting generateAllPendingAdvice...');

      // 获取所有未生成建议的订单ID，添加更多调试信息
      const pendingOrders = await this.connection.query(`
        SELECT 
          a.OrderID, 
          COUNT(*) as advice_count,
          GROUP_CONCAT(a.ID) as advice_ids,
          GROUP_CONCAT(a.AI_Created) as ai_created_status,
          GROUP_CONCAT(CASE 
            WHEN a.Advice_Text IS NULL THEN 'NULL'
            WHEN a.Advice_Text = '' THEN 'EMPTY'
            ELSE 'HAS_TEXT'
          END) as text_status,
          GROUP_CONCAT(a.Advice_User_ID) as advice_user_ids
        FROM Advice a
        WHERE (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
        GROUP BY a.OrderID
      `);

      console.log('SQL Query completed. Found pending orders:', pendingOrders);

      if (!pendingOrders || pendingOrders.length === 0) {
        // 添加更详细的诊断查询
        console.log('No pending orders found, running diagnostic queries...');

        const totalAdvice = await this.connection.query(`
          SELECT COUNT(*) as total FROM Advice
        `);
        console.log('Total advice records:', totalAdvice);

        const pendingAdvice = await this.connection.query(`
          SELECT COUNT(*) as pending 
          FROM Advice 
          WHERE AI_Created = 0 OR Advice_Text = '' OR Advice_Text IS NULL
        `);
        console.log('Total pending advice records:', pendingAdvice);

        const sampleAdvice = await this.connection.query(`
          SELECT ID, OrderID, AI_Created, Advice_Text, Advice_User_ID,
                 CASE 
                   WHEN Advice_Text IS NULL THEN 'NULL'
                   WHEN Advice_Text = '' THEN 'EMPTY'
                   ELSE 'HAS_TEXT'
                 END as text_status
          FROM Advice 
          LIMIT 5
        `);
        console.log('Sample of Advice records:', sampleAdvice);

        return {
          code: 200,
          message: 'No pending advice found',
          data: {
            totalAdvice,
            pendingAdvice,
            sampleAdvice,
          },
        };
      }

      const results = [];
      let successCount = 0;
      let failureCount = 0;

      // 为每个订单生成建议
      for (const order of pendingOrders) {
        try {
          console.log(`Processing order ${order.OrderID}:`, {
            adviceCount: order.advice_count,
            adviceIds: order.advice_ids,
            aiCreatedStatus: order.ai_created_status,
            textStatus: order.text_status,
            adviceUserIds: order.advice_user_ids,
          });

          // 获取该订单的Review和Summary数据
          const summaryData = await this.connection.query(`
            SELECT DISTINCT 
              GROUP_CONCAT(s.diagnosisName) as diagnosisNames,
              GROUP_CONCAT(s.summaryAdvise) as summaryAdvises,
              GROUP_CONCAT(s.consultAdvise) as consultAdvises
            FROM Order_Summary os
            JOIN Summary s ON os.SummaryID = s.summaryID
            WHERE os.OrderID = ?
          `, [order.OrderID]);

          if (
            !summaryData ||
            summaryData.length === 0 ||
            !summaryData[0].diagnosisNames
          ) {
            console.log(
              `No summary data found for order ${order.OrderID}, skipping...`,
            );
            failureCount++;
            results.push({
              orderID: order.OrderID,
              status: 'failed',
              error: 'No summary data found',
              adviceCount: order.advice_count,
              adviceIds: order.advice_ids,
            });
            continue;
          }

          // 获取每个建议的提示词
          const advicePrompts = await this.connection.query(
            `
            SELECT
              COALESCE(p.UserID, 1) AS prompt_userID,
              a.Advice_Module_ID AS prompt_advice_module_id,
              a.Advice_Type_ID AS prompt_advice_type_id,
              COALESCE(p.Prompt, (
                SELECT Prompt 
                FROM Prompt 
                WHERE UserID = 1 
                AND Advice_Module_ID = a.Advice_Module_ID 
                AND Advice_Type_ID = a.Advice_Type_ID 
                LIMIT 1
              )) AS prompt_text,
              a.ID as AdviceID,
              a.Advice_Text,
              a.datetime,
              a.Enable,
              a.AI_Created,
              a.OrderID,
              a.Assign_User_ID,
              a.Advice_User_ID
            FROM Advice a
            LEFT JOIN Prompt p ON p.UserID = a.Advice_User_ID 
              AND p.Advice_Module_ID = a.Advice_Module_ID 
              AND p.Advice_Type_ID = a.Advice_Type_ID
            WHERE a.OrderID = ?
              AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
          `,
            [order.OrderID],
          );

          const openai = new OpenAI({
            apiKey: process.env.DASHSCOPE_API_KEY,
            baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
          });

          // 为每个建议生成内容
          for (const prompt of advicePrompts) {
            try {
              console.log('Generating advice for prompt:', prompt.AdviceID);

              const userContent = `
诊断结果：${summaryData[0].diagnosisNames}
总检建议：${summaryData[0].summaryAdvises}
就医建议：${summaryData[0].consultAdvises}
`;

              const response = await openai.chat.completions.create({
                model: 'qwen-plus',
                temperature: 0.1,
                messages: [
                  { role: 'system', content: prompt.prompt_text },
                  { role: 'user', content: userContent },
                ],
              });

              const adviceText = response.choices[0].message.content;
              console.log('Generated advice text:', adviceText);

              // Update the advice in the database
              await this.updateAdviceText(prompt.AdviceID, adviceText);

              successCount++;
            } catch (error) {
              console.error(
                `Error generating advice for prompt ${prompt.AdviceID}:`,
                error,
              );
              failureCount++;
            }
          }

          results.push({
            orderID: order.OrderID,
            status: 'success',
            processedAdviceIds: order.advice_ids,
          });
        } catch (error) {
          console.error(`Error processing order ${order.OrderID}:`, error);
          failureCount++;
          results.push({
            orderID: order.OrderID,
            status: 'failed',
            error: error.message,
            adviceCount: order.advice_count,
            adviceIds: order.advice_ids,
          });
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: `Generated ${successCount} advice(s) successfully, ${failureCount} advice(s) failed`,
        data: results,
      };
    } catch (error) {
      console.error('Error in generateAllPendingAdvice:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getAdviceHistory(adviceId: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          l.*,
          u.Name as UserName,
          at.Name as AdviceTypeName
        FROM Advice_Edit_Log l
        LEFT JOIN User u ON l.Submit_User_ID = u.ID
        LEFT JOIN Advice_Type at ON l.Advice_Type_ID = at.ID
        WHERE l.Advice_ID = ?
        ORDER BY l.Submit_Time DESC
      `;

      return await this.connection.query(query, [adviceId]);
    } catch (error) {
      console.error('Error fetching advice history:', error);
      throw new Error('获取历史记录失败');
    }
  }

  async getAllAdviceHistory(): Promise<any[]> {
    try {
      const query = `
        SELECT 
          l.*,
          u.Name as UserName,
          at.Name as AdviceTypeName
        FROM Advice_Edit_Log l
        LEFT JOIN User u ON l.Submit_User_ID = u.ID
        LEFT JOIN Advice_Type at ON l.Advice_Type_ID = at.ID
        ORDER BY l.Submit_Time DESC
      `;

      return await this.connection.query(query);
    } catch (error) {
      console.error('Error fetching all advice history:', error);
      throw new Error('获取历史记录失败');
    }
  }

  async updateByOrderID(orderId: string | number, adviceData: any[]): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`更新订单ID为 ${orderId} 的建议，类型: ${typeof orderId}`);
      
      for (const advice of adviceData) {
        const { adviceId, adviceText, submitUserId } = advice;

        // 获取建议类型ID
        const adviceTypeResult = await queryRunner.query(
          'SELECT Advice_Type_ID FROM Advice WHERE ID = ?',
          [adviceId],
        );

        if (!adviceTypeResult || adviceTypeResult.length === 0) {
          throw new Error(`No advice found with ID: ${adviceId}`);
        }

        const adviceTypeId = adviceTypeResult[0].Advice_Type_ID;

        // 更新建议内容
        await queryRunner.query(
          'UPDATE Advice SET Advice_Text = ? WHERE ID = ?',
          [adviceText, adviceId],
        );

        // 记录修改历史
        await queryRunner.query(
          `
          INSERT INTO Advice_Edit_Log (
            Advice_ID,
            Advice_Text,
            Advice_Type_ID,
            Submit_User_ID,
            Is_AI_Generated
          ) VALUES (?, ?, ?, ?, ?)
        `,
          [adviceId, adviceText, adviceTypeId, submitUserId || 0, 0],
        );
      }

      await queryRunner.commitTransaction();
      this.logger.log(`成功更新订单ID为 ${orderId} 的建议`);
    } catch (error) {
      console.error('Error in updateByOrderID:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getLatestAdviceLog(orderId: string): Promise<any> {
    try {
      const query = `
        SELECT 
          l.*,
          u.Name as UserName,
          at.Name as AdviceTypeName
        FROM Advice_Edit_Log l
        LEFT JOIN User u ON l.Submit_User_ID = u.ID
        LEFT JOIN Advice_Type at ON l.Advice_Type_ID = at.ID
        WHERE l.Advice_ID IN (
          SELECT ID FROM Advice WHERE OrderID = ?
        )
        ORDER BY l.Submit_Time DESC
        LIMIT 1
      `;

      const result = await this.connection.query(query, [orderId]);
      return result[0] || null;
    } catch (error) {
      console.error('Error fetching latest advice log:', error);
      throw new Error('获取最新日志失败');
    }
  }

  async getByOrderUUID(orderUUID: string): Promise<any[]> {
    try {
      this.logger.log(`开始查询UUID ${orderUUID} 对应的订单ID`);
      
      // 先根据UUID格式的OrderID查询对应的Orders表ID
      const orderQuery = `
        SELECT ID
        FROM Orders
        WHERE OrderID = ?
      `;
      const orderResult = await this.connection.query(orderQuery, [orderUUID]);
      
      this.logger.log(`UUID查询结果: ${JSON.stringify(orderResult)}`);
      
      if (!orderResult || orderResult.length === 0) {
        this.logger.warn(`Order with UUID ${orderUUID} not found`);
        return []; // 返回空数组而不是抛出错误
      }
      
      const ordersId = orderResult[0].ID;
      this.logger.log(`找到订单ID: ${ordersId}, 开始查询建议数据`);
      
      const advices = await this.getByOrderID(ordersId);
      this.logger.log(`查询到建议数据条数: ${advices.length}`);
      
      return advices || []; // 确保始终返回数组
    } catch (error) {
      this.logger.error(`根据UUID获取订单建议失败: ${error.message}`, error.stack);
      return []; // 出错时返回空数组而不是抛出异常
    }
  }
}
