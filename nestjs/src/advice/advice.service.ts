import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';

import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity'; // Comment out if Review entity does not exist
import { ReviewSummary } from '../review-summary/entities/review-summary.entity'; // Comment out if ReviewSummary entity does not exist
import { Summary } from '../summary/entities/summary.entity'; // Ensure this path is correct
import { Connection } from 'typeorm';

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
    @InjectRepository(Summary)
    private summaryRepository: Repository<Summary>,
    private connection: Connection,
  ) {}

async create(advice: Partial<Advice>): Promise<Advice> {
  const queryRunner = this.connection.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  
  try {
    // 验证必需字段
    if (!advice.orderID) {
      throw new Error('OrderID is required');
    }

    // console.log('Creating advice with data:', advice);

    // 检查是否已存在相同 OrderID 的建议
    const existingAdvice = await this.adviceRepository.findOne({
      where: { orderID: advice.orderID }
    });

    if (existingAdvice) {
      console.log('Found existing advice, deleting:', existingAdvice);
      await this.adviceRepository.delete(existingAdvice.id);
    }

    // 创建新的建议记录
    const newAdvice = this.adviceRepository.create({
      orderID: advice.orderID,
      adviceModuleId: advice.adviceModuleId,
      adviceTypeId: advice.adviceTypeId,
      promptId: advice.promptId,
      adviceText: advice.adviceText || '',
      assignUserId: advice.assignUserId,
      adviceUserId: advice.adviceUserId,
      enable: advice.enable || 0,
      aiCreated: advice.aiCreated || 0
    });

    // console.log('Saving new advice:', newAdvice);

    const savedAdvice = await this.adviceRepository.save(newAdvice);
    // console.log('Saved advice:', savedAdvice);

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

    await queryRunner.commitTransaction();
    return populatedAdvice;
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
        adu.Name AS AdviceUserName
      FROM Advice a
      LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
      LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
      LEFT JOIN User au ON a.Assign_User_ID = au.ID
      LEFT JOIN User adu ON a.Advice_User_ID = adu.ID
      WHERE a.OrderID = ?
    `;
    
    try {
      const result = await this.connection.query(query, [orderID]);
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
        adviceUserName: row.AdviceUserName
      }));
    } catch (error) {
      console.error('Error executing getByOrderID query:', error);
      throw error;
    }
  }

  async getByAdviceUserID(adviceUserId: number): Promise<any[]> {
    try {
      // console.log(`Executing getByAdviceUserID query for user ID: ${adviceUserId}`);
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
  GROUP_CONCAT(s.diagnosisName, ' ||| ') AS diagnosisNames
FROM Advice a
JOIN Orders o ON a.OrderID = o.OrderID
JOIN Customer c ON o.UserID = c.customer_id
LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
LEFT JOIN Review r ON o.OrderID = r.OrderID
LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
WHERE a.Advice_User_ID = ?
GROUP BY a.OrderID, a.Advice_Module_ID, a.Prompt_ID, a.Advice_Text, a.Assign_User_ID, a.Advice_User_ID, c.name, c.phone, c.gender, o.Order_Time, am.name
      `, [adviceUserId]);
      
      // console.log(`Query result for user ID ${adviceUserId}:`, result);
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
}
