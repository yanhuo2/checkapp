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

@Injectable()
export class AdviceService {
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
  ) {}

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
          AND a.AI_Created = 0
      `, [orderID]);

      console.log('Found advice prompts:', advicePrompts);

      if (!advicePrompts || advicePrompts.length === 0) {
        return {
          code: 200,
          message: 'All advice has been generated for this order',
          data: []
        };
      }

      // Get review for the order using raw query
      const reviews = await this.connection.query(`
        SELECT ID, reviewId, OrderID
        FROM Review
        WHERE OrderID = ?
      `, [orderID]);

      console.log('Found reviews:', reviews);

      if (!reviews || reviews.length === 0) {
        throw new Error('Review not found for this order');
      }

      const review = reviews[0];
      console.log('Selected review:', review);

      // Get review summaries using reviewId
      const reviewSummaries = await this.connection.query(`
        SELECT ReviewID, SummaryID
        FROM Review_Summary
        WHERE ReviewID = ?
      `, [review.reviewId]);

      console.log('Found review summaries:', reviewSummaries);

      if (!reviewSummaries || reviewSummaries.length === 0) {
        throw new Error('No summaries found for this review');
      }

      // Get summaries
      const summaryIds = reviewSummaries.map(rs => rs.SummaryID);
      console.log('Summary IDs:', summaryIds);

      const summariesQuery = `
        SELECT summaryID, diagnosisName
        FROM Summary
        WHERE summaryID IN (${summaryIds.map(() => '?').join(',')})
      `;
      const summaries = await this.connection.query(summariesQuery, summaryIds);

      console.log('Found summaries:', summaries);

      if (!summaries || summaries.length === 0) {
        throw new Error('No summaries found');
      }

      // Get diagnosis names from summaries
      const diagnosisNames = summaries.map(s => s.diagnosisName).join(', ');
      console.log('Diagnosis names:', diagnosisNames);

      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
      });

      const results = [];

      // Generate advice for each prompt
      for (const prompt of advicePrompts) {
        try {
          console.log('Generating advice for prompt:', prompt.AdviceID);

          const response = await openai.chat.completions.create({
            model: "qwen-plus",
            temperature: 0.1,
            messages: [
              { role: 'system', content: prompt.prompt_text },
              { role: 'user', content: diagnosisNames }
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
}
