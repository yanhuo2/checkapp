import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { OpenAI } from 'openai';
import { Database } from 'sqlite3';
import * as path from 'path';

interface AdviceRow {
  Advice_Type_ID: number;
}

@Injectable()
export class AdviceService {
  private db: Database;

  constructor(
    @InjectRepository(Advice)
    private adviceRepository: Repository<Advice>,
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
    @InjectRepository(ReviewSummary)
    private reviewSummaryRepository: Repository<ReviewSummary>,
    @InjectRepository(SummaryEntity)
    private summaryRepository: Repository<SummaryEntity>,
    private connection: Connection,
  ) {
    this.db = new Database(path.join(process.cwd(), 'my_app.sqlite'), (err) => {
      if (err) {
        console.error('Error connecting to database:', err);
      } else {
        console.log('Successfully connected to database');
      }
    });
  }

  async create(advice: Partial<Advice>): Promise<Advice[]> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 验证必需字段
      if (!advice.orderID || !advice.adviceModuleId) {
        throw new Error('OrderID and adviceModuleId are required');
      }

      // 获取该管理模块关联的所有建议类型
      const relatedAdviceTypes = await this.connection.query(`
        SELECT Advice_Type_ID 
        FROM Advice_Module_Advice_Type 
        WHERE Advice_Module_ID = ?
      `, [advice.adviceModuleId]);

      // 删除该订单下该管理模块的所有已存在建议
      await this.adviceRepository.delete({
        orderID: advice.orderID,
        adviceModuleId: advice.adviceModuleId
      });

      const savedAdvices = [];

      // 为每个关联的建议类型创建一条记录
      for (const type of relatedAdviceTypes) {
        const newAdvice = this.adviceRepository.create({
          orderID: advice.orderID,
          adviceModuleId: advice.adviceModuleId,
          adviceTypeId: type.Advice_Type_ID,
          promptId: advice.promptId,
          adviceText: advice.adviceText || '',
          assignUserId: advice.assignUserId,
          adviceUserId: advice.adviceUserId,
          enable: advice.enable || 0,
          aiCreated: advice.aiCreated || 0
        });

        const savedAdvice = await this.adviceRepository.save(newAdvice);
        
        // 获取完整的建议信息
        const populatedAdvice = await this.adviceRepository.findOne({
          where: { id: savedAdvice.id },
          relations: {
            adviceModule: true,
            adviceType: true,
            assignUser: true,
            adviceUser: true
          }
        });

        savedAdvices.push(populatedAdvice);
      }

      await queryRunner.commitTransaction();
      return savedAdvices;
    } catch (err) {
      console.error('Error creating advice:', err);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<Advice[]> {
    return this.adviceRepository.find();
  }

  async getByOrderID(orderID: string): Promise<any[]> {
    const query = `
      SELECT
        a.ID,
        a.OrderID,
        a.Advice_Module_ID,
        a.Advice_Type_ID,
        a.Prompt_ID,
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
      LEFT JOIN Review r ON a.OrderID = r.OrderID
      WHERE a.OrderID = ?
    `;
    
    try {
      const result = await this.connection.query(query, [orderID]);
      const baseUrl = process.env.REPORT_BASE_URL || 'https://wx-agent.medicheck.com.cn/ygxrmyy/data/';
      return result.map(row => ({
        id: row.ID,
        orderID: row.OrderID,
        adviceModuleId: row.Advice_Module_ID,
        adviceModuleName: row.AdviceModuleName,
        adviceTypeId: row.Advice_Type_ID,
        adviceTypeName: row.AdviceTypeName,
        promptId: row.Prompt_ID,
        adviceText: row.Advice_Text,
        assignUserId: row.Assign_User_ID,
        assignUserName: row.AssignUserName,
        adviceUserId: row.Advice_User_ID,
        adviceUserName: row.AdviceUserName,
        reportUrl: row.ReportURL ? `${baseUrl}${row.ReportURL}` : null
      }));
    } catch (error) {
      console.error('Error executing getByOrderID query:', error);
      throw error;
    }
  }

  async getByAdviceUserID(adviceUserId: number): Promise<any[]> {
    try {
      const result = await this.connection.query(`
        SELECT 
          a.OrderID,
          a.Advice_Module_ID,
          a.Prompt_ID,
          a.Advice_Text,
          a.Assign_User_ID,
          a.Advice_User_ID,
          c.name,
          c.phone,
          c.gender,
          o.Order_Time,
          am.name AS AdviceModuleName,
          GROUP_CONCAT(s.diagnosisName) AS diagnosisNames
        FROM Advice a
        JOIN Orders o ON a.OrderID = o.OrderID
        JOIN Customer c ON o.UserID = c.customer_id
        LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
        LEFT JOIN Review r ON o.OrderID = r.OrderID
        LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
        LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
        WHERE a.OrderID IN (
          SELECT OrderID
          FROM Advice
          WHERE Advice_User_ID = ?
          GROUP BY OrderID
        )
        GROUP BY a.OrderID
        ORDER BY o.Order_Time DESC
      `, [adviceUserId]);
      
      return result;
    } catch (error) {
      console.error(`Error in getByAdviceUserID for user ID ${adviceUserId}:`, error);
      throw error;
    }
  }

  async updateByAdviceID(adviceID: number, adviceText: string): Promise<any> {
    const result = await this.adviceRepository.update(adviceID, { adviceText, aiCreated: 1 });
    return result.affected > 0 ? { adviceID, adviceText } : null;
  }

  async updateByOrderIDAndAdviceTypeID(orderID: string, adviceTypeID: number, adviceText: string): Promise<any> {
    const result = await this.adviceRepository.update({ orderID, adviceType: { id: adviceTypeID } }, { adviceText });
    return result.affected > 0 ? { orderID, adviceTypeID, adviceText } : null;
  }

  findOne(id: number): Promise<Advice> {
    return this.adviceRepository.findOne({ where: { id } });
  }

  async update(id: number, advice: Partial<Advice>): Promise<Advice> {
    const existingAdvice = await this.adviceRepository.findOne({ where: { id } });
    if (!existingAdvice) {
      throw new Error('Advice not found');
    }
    // console.log(advice)
    // 确保 aiCreated 字段被更新
    if (advice.aiCreated !== undefined) {
      existingAdvice.aiCreated = advice.aiCreated;
    }
    const updatedAdvice = await this.adviceRepository.save({ ...existingAdvice, ...advice });
    const populatedAdvice = await this.adviceRepository.findOne({
      where: { id: updatedAdvice.id },
      relations: ['adviceModule', 'adviceType', 'assignUser', 'adviceUser'],
    });
    return populatedAdvice;
  }

  async remove(id: number): Promise<any> {
    const result = await this.adviceRepository.delete(id);
    if (result.affected === 0) {
      throw new Error('Advice not found');
    }
    return result;
  }

  async updateMultiple(updateAdvices: { adviceId: number | string; adviceText: string }[]): Promise<any[]> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const results = [];
      for (const advice of updateAdvices) {
        // 确保 adviceId 是数字类型
        const adviceId = typeof advice.adviceId === 'string' ? parseInt(advice.adviceId, 10) : advice.adviceId;
        
        console.log('Updating advice:', { adviceId, adviceText: advice.adviceText });
        
        const result = await this.adviceRepository.update(
          adviceId,
          { adviceText: advice.adviceText }
        );
        
        console.log('Update result:', result);
        
        if (result.affected > 0) {
          const updatedAdvice = await this.adviceRepository.findOne({
            where: { id: adviceId },
            relations: ['adviceModule', 'adviceType', 'assignUser', 'adviceUser']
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

  async generateAIAdvice(orderID: string): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log('Starting AI advice generation for order:', orderID);

      // Get advice prompts from the database
      const advicePrompts = await this.connection.query(`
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
          a.Prompt_ID,
          a.Assign_User_ID,
          a.Advice_User_ID
        FROM Advice a
        LEFT JOIN Prompt p ON p.UserID = a.Advice_User_ID 
          AND p.Advice_Module_ID = a.Advice_Module_ID 
          AND p.Advice_Type_ID = a.Advice_Type_ID
        WHERE a.OrderID = ?
          AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
      `, [orderID]);

      console.log('Found advice prompts:', advicePrompts);

      if (!advicePrompts || advicePrompts.length === 0) {
        return {
          code: 200,
          message: 'No pending advice found for this order',
          data: []
        };
      }

      // Get review and summaries in a single query
      const summaryData = await this.connection.query(`
        WITH ReviewData AS (
          SELECT r.reviewId, r.OrderID
          FROM Review r
          WHERE r.OrderID = ?
        ),
        SummaryData AS (
          SELECT DISTINCT s.diagnosisName, s.summaryAdvise, s.consultAdvise
          FROM ReviewData rd
          JOIN Review_Summary rs ON rd.reviewId = rs.ReviewID
          JOIN Summary s ON rs.SummaryID = s.summaryID
        )
        SELECT 
          GROUP_CONCAT(diagnosisName) as diagnosisNames,
          GROUP_CONCAT(summaryAdvise) as summaryAdvises,
          GROUP_CONCAT(consultAdvise) as consultAdvises
        FROM SummaryData
      `, [orderID]);

      console.log('Summary data:', summaryData);

      if (!summaryData || summaryData.length === 0 || !summaryData[0].diagnosisNames) {
        throw new Error('No summary data found for this order');
      }

      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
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
            model: "qwen-plus",
            temperature: 0.1,
            messages: [
              { role: 'system', content: prompt.prompt_text },
              { role: 'user', content: userContent }
            ]
          });

          const adviceText = response.choices[0].message.content;
          console.log('Generated advice text:', adviceText);

          // Update the advice in the database
          await this.updateByAdviceID(prompt.AdviceID, adviceText);

          results.push({
            adviceID: prompt.AdviceID,
            adviceText,
            moduleID: prompt.prompt_advice_module_id,
            typeID: prompt.prompt_advice_type_id
          });
        } catch (error) {
          console.error(`Error generating advice for prompt ${prompt.AdviceID}:`, error);
          throw error;
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: 'AI advice generated successfully',
        data: results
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
            sampleAdvice
          }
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
            adviceUserIds: order.advice_user_ids
          });

          // 获取该订单的Review和Summary数据
          const summaryData = await this.connection.query(`
            WITH ReviewData AS (
              SELECT r.reviewId, r.OrderID
              FROM Review r
              WHERE r.OrderID = ?
            ),
            SummaryData AS (
              SELECT DISTINCT s.diagnosisName, s.summaryAdvise, s.consultAdvise
              FROM ReviewData rd
              JOIN Review_Summary rs ON rd.reviewId = rs.ReviewID
              JOIN Summary s ON rs.SummaryID = s.summaryID
            )
            SELECT 
              GROUP_CONCAT(diagnosisName) as diagnosisNames,
              GROUP_CONCAT(summaryAdvise) as summaryAdvises,
              GROUP_CONCAT(consultAdvise) as consultAdvises
            FROM SummaryData
          `, [order.OrderID]);

          if (!summaryData || summaryData.length === 0 || !summaryData[0].diagnosisNames) {
            console.log(`No summary data found for order ${order.OrderID}, skipping...`);
            failureCount++;
            results.push({
              orderID: order.OrderID,
              status: 'failed',
              error: 'No summary data found',
              adviceCount: order.advice_count,
              adviceIds: order.advice_ids
            });
            continue;
          }

          // 获取每个建议的提示词
          const advicePrompts = await this.connection.query(`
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
              a.Prompt_ID,
              a.Assign_User_ID,
              a.Advice_User_ID
            FROM Advice a
            LEFT JOIN Prompt p ON p.UserID = a.Advice_User_ID 
              AND p.Advice_Module_ID = a.Advice_Module_ID 
              AND p.Advice_Type_ID = a.Advice_Type_ID
            WHERE a.OrderID = ?
              AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
          `, [order.OrderID]);

          const openai = new OpenAI({
            apiKey: process.env.DASHSCOPE_API_KEY,
            baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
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
                model: "qwen-plus",
                temperature: 0.1,
                messages: [
                  { role: 'system', content: prompt.prompt_text },
                  { role: 'user', content: userContent }
                ]
              });

              const adviceText = response.choices[0].message.content;
              console.log('Generated advice text:', adviceText);

              // Update the advice in the database
              await this.updateByAdviceID(prompt.AdviceID, adviceText);

              successCount++;
            } catch (error) {
              console.error(`Error generating advice for prompt ${prompt.AdviceID}:`, error);
              failureCount++;
            }
          }

          results.push({
            orderID: order.OrderID,
            status: 'success',
            processedAdviceIds: order.advice_ids
          });
        } catch (error) {
          console.error(`Error processing order ${order.OrderID}:`, error);
          failureCount++;
          results.push({
            orderID: order.OrderID,
            status: 'failed',
            error: error.message,
            adviceCount: order.advice_count,
            adviceIds: order.advice_ids
          });
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: `Generated ${successCount} advice(s) successfully, ${failureCount} advice(s) failed`,
        data: results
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
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT 
          l.*,
          u.Name as UserName,
          at.Name as AdviceTypeName
        FROM Advice_Edit_Log l
        LEFT JOIN User u ON l.Submit_User_ID = u.ID
        LEFT JOIN Advice_Type at ON l.Advice_Type_ID = at.ID
        WHERE l.Advice_ID = ?
        ORDER BY l.Submit_Time DESC`,
        [adviceId],
        (err, rows) => {
          if (err) {
            console.error('Error fetching advice history:', err);
            reject(new Error('获取历史记录失败'));
            return;
          }
          resolve(rows);
        }
      );
    });
  }

  async getAllAdviceHistory(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT 
          l.*,
          u.Name as UserName,
          at.Name as AdviceTypeName
        FROM Advice_Edit_Log l
        LEFT JOIN User u ON l.Submit_User_ID = u.ID
        LEFT JOIN Advice_Type at ON l.Advice_Type_ID = at.ID
        ORDER BY l.Submit_Time DESC`,
        [],
        (err, rows) => {
          if (err) {
            console.error('Error fetching all advice history:', err);
            reject(new Error('获取历史记录失败'));
            return;
          }
          resolve(rows);
        }
      );
    });
  }

  async updateByOrderID(orderId: string, adviceData: any[]): Promise<void> {
    console.log('Starting updateByOrderID with:', { orderId, adviceData });
    
    return new Promise(async (resolve, reject) => {
      try {
        for (const advice of adviceData) {
          const { adviceId, adviceText, submitUserId } = advice;
          console.log('Processing advice:', { adviceId, adviceText, submitUserId });
          
          // 获取建议类型ID
          const adviceTypeId = await new Promise<number>((innerResolve, innerReject) => {
            this.db.get(
              'SELECT Advice_Type_ID FROM Advice WHERE ID = ?',
              [adviceId],
              (err, row: any) => {
                if (err) {
                  console.error('Error getting Advice_Type_ID:', err);
                  innerReject(err);
                  return;
                }
                if (!row) {
                  console.error('No advice found with ID:', adviceId);
                  innerReject(new Error(`No advice found with ID: ${adviceId}`));
                  return;
                }
                console.log('Got Advice_Type_ID:', row.Advice_Type_ID);
                innerResolve(row.Advice_Type_ID);
              }
            );
          });

          // 更新建议内容
          await new Promise<void>((updateResolve, updateReject) => {
            this.db.run(
              'UPDATE Advice SET Advice_Text = ? WHERE ID = ?',
              [adviceText, adviceId],
              function(err) {
                if (err) {
                  console.error('Error updating advice:', err);
                  updateReject(err);
                  return;
                }
                console.log('Update result:', this.changes);
                updateResolve();
              }
            );
          });

          // 检查表是否存在
          const tableExists = await new Promise<boolean>((checkResolve, checkReject) => {
            this.db.get(
              "SELECT name FROM sqlite_master WHERE type='table' AND name='Advice_Edit_Log'",
              [],
              (err, row) => {
                if (err) {
                  console.error('Error checking table:', err);
                  checkReject(err);
                  return;
                }
                checkResolve(!!row);
              }
            );
          });

          if (!tableExists) {
            console.log('Creating Advice_Edit_Log table...');
            await new Promise<void>((createResolve, createReject) => {
              this.db.run(`
                CREATE TABLE IF NOT EXISTS Advice_Edit_Log (
                  ID INTEGER PRIMARY KEY AUTOINCREMENT,
                  Advice_ID INTEGER NOT NULL,
                  Advice_Text TEXT NOT NULL,
                  Advice_Type_ID INTEGER NOT NULL,
                  Submit_User_ID INTEGER NOT NULL,
                  Submit_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
                  Is_AI_Generated INTEGER DEFAULT 0,
                  FOREIGN KEY(Advice_ID) REFERENCES Advice(ID),
                  FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID),
                  FOREIGN KEY(Submit_User_ID) REFERENCES User(ID)
                )
              `, (err) => {
                if (err) {
                  console.error('Error creating table:', err);
                  createReject(err);
                  return;
                }
                console.log('Table created successfully');
                createResolve();
              });
            });
          }

          // 记录修改历史
          const insertSql = `
            INSERT INTO Advice_Edit_Log (
              Advice_ID,
              Advice_Text,
              Advice_Type_ID,
              Submit_User_ID,
              Is_AI_Generated
            ) VALUES (?, ?, ?, ?, ?)
          `;
          const insertParams = [adviceId, adviceText, adviceTypeId, submitUserId || 0, 0];
          console.log('Executing insert with params:', insertParams);
          
          await new Promise<void>((insertResolve, insertReject) => {
            this.db.run(insertSql, insertParams, function(err) {
              if (err) {
                console.error('Error inserting log:', err);
                insertReject(err);
                return;
              }
              console.log('Log insert result:', this.lastID);
              insertResolve();
            });
          });
        }
        
        console.log('All operations completed successfully');
        resolve();
      } catch (error) {
        console.error('Error in updateByOrderID:', error);
        reject(error);
      }
    });
  }

  async getLatestAdviceLog(orderId: string): Promise<any> {
    console.log('Service: Getting latest log for order:', orderId);
    return new Promise((resolve, reject) => {
      this.db.get(
        `SELECT 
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
        LIMIT 1`,
        [orderId],
        (err, row) => {
          if (err) {
            console.error('Error fetching latest advice log:', err);
            reject(new Error('获取最新日志失败'));
            return;
          }
          console.log('Found latest log:', row);
          resolve(row || null);
        }
      );
    });
  }
}
