import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';

import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity'; // Comment out if Review entity does not exist
import { ReviewSummaryEntity } from '../review-summary/entities/review-summary.entity'; // Comment out if ReviewSummary entity does not exist
import { SummaryEntity } from '../summary/entities/summary.entity'; // Ensure this path is correct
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
  @InjectRepository(ReviewSummaryEntity)
  private reviewSummaryRepository: Repository<ReviewSummaryEntity>,
  @InjectRepository(SummaryEntity)
  private summaryRepository: Repository<SummaryEntity>,
  private connection: Connection,
) {}

async create(advice: Partial<Advice>): Promise<Advice> {
  const queryRunner = this.connection.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  try {
    const existingAdvice = await this.adviceRepository.findOne({ where: { orderID: advice.orderID } });
    if (existingAdvice) {
      await this.adviceRepository.remove(existingAdvice);
    }
    const newAdvice = this.adviceRepository.create(advice);
    await queryRunner.manager.save(newAdvice);
    await queryRunner.commitTransaction();
    return newAdvice;
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();
  }
}

async findAll(): Promise<Advice[]> {
  return this.adviceRepository.find();
}

async getByOrderID(orderID: number): Promise<any[]> {
  const advices = await this.adviceRepository
    .createQueryBuilder('advice')
    .leftJoinAndSelect('advice.adviceModule', 'adviceModule')
    .leftJoinAndSelect('advice.adviceType', 'adviceType')
    .leftJoinAndSelect('advice.assignUser', 'assignUser')
    .leftJoinAndSelect('advice.adviceUser', 'adviceUser')
    .where('advice.orderID = :orderID', { orderID })
    .getMany();

  return advices.map(advice => ({
    id: advice.id,
    orderID: advice.orderID,
    adviceModuleId: advice.adviceModule.id,
    adviceModuleName: advice.adviceModule.name,
    adviceTypeId: advice.adviceType.id,
    adviceTypeName: advice.adviceType.name,
    promptId: advice.promptId,
    adviceText: advice.adviceText,
    assignUserId: advice.assignUser.id,
    assignUserName: advice.assignUser.name,
    adviceUserId: advice.adviceUser.id,
    adviceUserName: advice.adviceUser.name,
  }));
}

async getByAdviceUserID(adviceUserId: number): Promise<any[]> {
  const advices = await this.connection.query(`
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

  const uniqueAdvicesMap = new Map();
  advices.forEach(row => {
    const key = `${row.OrderID}-${row.Advice_Module_ID}`;
    if (!uniqueAdvicesMap.has(key)) {
      uniqueAdvicesMap.set(key, {
        id: row.ID,
        orderID: row.OrderID,
        adviceModuleId: row.Advice_Module_ID,
        promptId: row.Prompt_ID,
        adviceText: row.Advice_Text,
        assignUserId: row.Assign_User_ID,
        adviceUserId: row.Advice_User_ID,
        name: row.name,
        phone: row.phone,
        gender: row.gender,
        orderTime: row.Order_Time,
        adviceModuleName: row.AdviceModuleName,
        diagnosisNames: row.diagnosisNames
      });
    }
  });
  return Array.from(uniqueAdvicesMap.values());
}

async updateByAdviceID(adviceID: number, adviceText: string): Promise<any> {
  const result = await this.adviceRepository.update(adviceID, { adviceText, aiCreated: true });
  return result.affected > 0 ? { adviceID, adviceText } : null;
}

async updateByOrderIDAndAdviceTypeID(orderID: string, adviceTypeID: number, adviceText: string): Promise<any> {
  const result = await this.adviceRepository.update({ orderID, adviceType: { id: adviceTypeID } }, { adviceText });
  return result.affected > 0 ? { orderID, adviceTypeID, adviceText } : null;
}

  findOne(id: number): Promise<Advice> {
    return this.adviceRepository.findOneBy({ id });
  }

  update(id: number, advice: Partial<Advice>): Promise<any> {
    return this.adviceRepository.update(id, advice);
  }

  remove(id: number): Promise<any> {
    return this.adviceRepository.delete(id);
  }
}
