import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Summary } from './entities/summary.entity';
import { CreateSummaryDto } from './dto/create-summary.dto';

@Injectable()
export class SummaryService {
  constructor(
    @InjectRepository(Summary)
    private readonly summaryRepository: Repository<Summary>,
  ) { }

  async create(createSummaryDto: CreateSummaryDto): Promise<Summary> {
    const newSummary = this.summaryRepository.create(createSummaryDto);
    return this.summaryRepository.save(newSummary);
  }

  async findAll(): Promise<Summary[]> {
    return this.summaryRepository.find();
  }

  async findOne(id: number): Promise<Summary | null> {
    return this.summaryRepository.findOneBy({ ID: id });
  }

  async update(
    id: number,
    updateData: Partial<CreateSummaryDto>,
  ): Promise<Summary> {
    await this.summaryRepository.update({ ID: id }, updateData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.summaryRepository.delete({ ID: id });
  }

  /**
   * 查询包含重要异常(isCritical=1)的订单及客户信息
   * 针对同一订单存在多个重要异常小结的情况，进行去重，只返回一条记录
   */
  async findCriticalSummaries(limit?: number, months?: number, startDate?: string, endDate?: string): Promise<any[]> {
    let sql = `
      SELECT
        c.ID AS customer_id,
        o.ID AS order_id,
        MAX(s.ID) AS summary_id,
        1 AS isCritical
      FROM
        summary s
      JOIN
        order_summary os ON s.ID = os.SummaryID
      JOIN
        orders o ON os.OrderID = o.ID
      JOIN
        customer c ON o.Customer_ID = c.ID
    `;

    const params: any[] = [];

    if (startDate) {
      sql += ` AND o.Order_Time >= ?`;
      params.push(startDate);

      if (endDate) {
        sql += ` AND o.Order_Time <= ?`;
        params.push(endDate);
      }
    } else if (months) {
      sql += ` AND o.Order_Time >= DATE_SUB(NOW(), INTERVAL ? MONTH)`;
      params.push(months);
    }

    sql += `
      GROUP BY
        c.ID, o.ID
    `;

    if (limit) {
      sql += ` LIMIT ?`;
      params.push(limit);
    }

    return this.summaryRepository.query(sql, params);
  }
}
