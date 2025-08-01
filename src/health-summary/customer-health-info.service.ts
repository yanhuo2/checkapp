import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';

@Injectable()
export class CustomerHealthInfoService {
  private readonly logger = new Logger(CustomerHealthInfoService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  /**
   * 获取客户健康信息汇总
   */
  async getHealthInfo(customerId: number) {
    try {
      // 获取既往病史
      const medicalHistory = await this.getMedicalHistory(customerId);
      
      // 获取用药信息
      const medication = await this.getMedication(customerId);
      
      // 获取生活方式信息
      const lifestyle = await this.getLifestyle(customerId);

      return {
        customerId,
        medicalHistory,
        medication,
        lifestyle,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`获取客户${customerId}健康信息失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取既往病史
   */
  async getMedicalHistory(customerId: number) {
    const query = `
      SELECT 
        mh.history_id as id,
        mh.content,
        mh.operator,
        mh.create_time as createTime,
        mh.update_time as updateTime,
        d.code as type,
        d.name as typeName
      FROM Customer_Medical_History mh
      LEFT JOIN Dictionary d ON mh.dict_id = d.id
      WHERE mh.customer_id = ?
      ORDER BY d.sort_order, mh.create_time DESC
    `;

    const results = await this.customerRepository.query(query, [customerId]);
    
    // 按类型分组
    const grouped = {
      SURGERY: [],      // 手术史
      ALLERGY: [],      // 过敏史
      CHRONIC: [],      // 慢性病
      GENETIC: []       // 遗传疾病
    };

    results.forEach(item => {
      if (grouped[item.type]) {
        grouped[item.type].push({
          id: item.id,
          content: item.content,
          operator: item.operator,
          createTime: item.createTime,
          updateTime: item.updateTime
        });
      }
    });

    return grouped;
  }

  /**
   * 获取用药信息
   */
  async getMedication(customerId: number) {
    const query = `
      SELECT 
        m.medication_id as id,
        m.content,
        m.operator,
        m.create_time as createTime,
        m.update_time as updateTime,
        d.code as type,
        d.name as typeName
      FROM Customer_Medication m
      LEFT JOIN Dictionary d ON m.dict_id = d.id
      WHERE m.customer_id = ?
      ORDER BY d.sort_order, m.create_time DESC
    `;

    const results = await this.customerRepository.query(query, [customerId]);
    
    // 按类型分组
    const grouped = {
      LONG_TERM: [],    // 长期用药
      VACCINE: []       // 疫苗接种记录
    };

    results.forEach(item => {
      if (grouped[item.type]) {
        grouped[item.type].push({
          id: item.id,
          content: item.content,
          operator: item.operator,
          createTime: item.createTime,
          updateTime: item.updateTime
        });
      }
    });

    return grouped;
  }

  /**
   * 获取生活方式信息
   */
  async getLifestyle(customerId: number) {
    const query = `
      SELECT 
        l.detail_id as id,
        l.content,
        l.operator,
        l.create_time as createTime,
        l.update_time as updateTime,
        d.code as type,
        d.name as typeName
      FROM Customer_Lifestyle_Detail l
      LEFT JOIN Dictionary d ON l.dict_id = d.id
      WHERE l.customer_id = ?
      ORDER BY d.sort_order DESC
      LIMIT 1
    `;

    const results = await this.customerRepository.query(query, [customerId]);
    
    // 转换为键值对格式
    const lifestyle = {
      EXERCISE: null,   // 运动情况
      DIET: null,       // 饮食习惯
      SLEEP: null,      // 睡眠情况
      MENTAL: null,     // 心理状态
      SMOKING: null,    // 吸烟情况
      DRINKING: null    // 饮酒情况
    };

    // 获取每个类型的最新记录
    for (const type of Object.keys(lifestyle)) {
      const typeQuery = `
        SELECT 
          l.detail_id as id,
          l.content,
          l.operator,
          l.create_time as createTime,
          l.update_time as updateTime
        FROM Customer_Lifestyle_Detail l
        LEFT JOIN Dictionary d ON l.dict_id = d.id
        WHERE l.customer_id = ? AND d.code = ?
        ORDER BY l.update_time DESC
        LIMIT 1
      `;
      
      const typeResults = await this.customerRepository.query(typeQuery, [customerId, type]);
      
      if (typeResults.length > 0) {
        lifestyle[type] = typeResults[0];
      }
    }

    return lifestyle;
  }

  /**
   * 添加既往病史
   */
  async addMedicalHistory(customerId: number, type: string, content: string, operator?: string) {
    // 获取字典ID
    const dictQuery = `SELECT id FROM Dictionary WHERE category = 'MEDICAL_HISTORY' AND code = ?`;
    const dictResult = await this.customerRepository.query(dictQuery, [type]);
    
    if (dictResult.length === 0) {
      throw new NotFoundException(`不支持的病史类型: ${type}`);
    }

    const insertQuery = `
      INSERT INTO Customer_Medical_History (customer_id, dict_id, content, operator, create_time, update_time)
      VALUES (?, ?, ?, ?, NOW(), NOW())
    `;
    
    const result = await this.customerRepository.query(insertQuery, [
      customerId, 
      dictResult[0].id, 
      content, 
      operator || '系统'
    ]);

    return {
      id: result.insertId,
      customerId,
      type,
      content,
      operator: operator || '系统',
      createTime: new Date()
    };
  }

  /**
   * 添加用药信息
   */
  async addMedication(customerId: number, type: string, content: string, operator?: string) {
    // 获取字典ID
    const dictQuery = `SELECT id FROM Dictionary WHERE category = 'MEDICATION' AND code = ?`;
    const dictResult = await this.customerRepository.query(dictQuery, [type]);
    
    if (dictResult.length === 0) {
      throw new NotFoundException(`不支持的用药类型: ${type}`);
    }

    const insertQuery = `
      INSERT INTO Customer_Medication (customer_id, dict_id, content, operator, create_time, update_time)
      VALUES (?, ?, ?, ?, NOW(), NOW())
    `;
    
    const result = await this.customerRepository.query(insertQuery, [
      customerId, 
      dictResult[0].id, 
      content, 
      operator || '系统'
    ]);

    return {
      id: result.insertId,
      customerId,
      type,
      content,
      operator: operator || '系统',
      createTime: new Date()
    };
  }

  /**
   * 更新或添加生活方式信息
   */
  async updateLifestyle(customerId: number, type: string, content: string, operator?: string) {
    // 获取字典ID
    const dictQuery = `SELECT id FROM Dictionary WHERE category = 'LIFESTYLE' AND code = ?`;
    const dictResult = await this.customerRepository.query(dictQuery, [type]);
    
    if (dictResult.length === 0) {
      throw new NotFoundException(`不支持的生活方式类型: ${type}`);
    }

    // 检查是否已存在该类型的记录
    const existQuery = `
      SELECT detail_id FROM Customer_Lifestyle_Detail l
      LEFT JOIN Dictionary d ON l.dict_id = d.id
      WHERE l.customer_id = ? AND d.code = ?
      ORDER BY l.update_time DESC
      LIMIT 1
    `;
    
    const existResult = await this.customerRepository.query(existQuery, [customerId, type]);

    if (existResult.length > 0) {
      // 更新现有记录
      const updateQuery = `
        UPDATE Customer_Lifestyle_Detail 
        SET content = ?, operator = ?, update_time = NOW()
        WHERE detail_id = ?
      `;
      
      await this.customerRepository.query(updateQuery, [
        content, 
        operator || '系统', 
        existResult[0].detail_id
      ]);

      return {
        id: existResult[0].detail_id,
        customerId,
        type,
        content,
        operator: operator || '系统',
        updated: true
      };
    } else {
      // 创建新记录
      const insertQuery = `
        INSERT INTO Customer_Lifestyle_Detail (customer_id, dict_id, content, operator, create_time, update_time)
        VALUES (?, ?, ?, ?, NOW(), NOW())
      `;
      
      const result = await this.customerRepository.query(insertQuery, [
        customerId, 
        dictResult[0].id, 
        content, 
        operator || '系统'
      ]);

      return {
        id: result.insertId,
        customerId,
        type,
        content,
        operator: operator || '系统',
        created: true
      };
    }
  }

  /**
   * 删除健康信息项目
   */
  async deleteHealthItem(category: string, itemId: number) {
    let deleteQuery: string;
    
    switch (category) {
      case 'MEDICAL_HISTORY':
        deleteQuery = `DELETE FROM Customer_Medical_History WHERE history_id = ?`;
        break;
      case 'MEDICATION':
        deleteQuery = `DELETE FROM Customer_Medication WHERE medication_id = ?`;
        break;
      case 'LIFESTYLE':
        deleteQuery = `DELETE FROM Customer_Lifestyle_Detail WHERE detail_id = ?`;
        break;
      default:
        throw new NotFoundException(`不支持的健康信息类别: ${category}`);
    }

    const result = await this.customerRepository.query(deleteQuery, [itemId]);
    
    return {
      deleted: result.affectedRows > 0,
      category,
      itemId
    };
  }
}