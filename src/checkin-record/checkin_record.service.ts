import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class CheckinRecordService {
  private readonly logger = new Logger(CheckinRecordService.name);

  constructor(
    @InjectRepository(CheckinRecord)
    private readonly checkinRecordRepository: Repository<CheckinRecord>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    const record = this.checkinRecordRepository.create(checkinRecord);
    return this.checkinRecordRepository.save(record);
  }

  async findOne(ID: number): Promise<CheckinRecord> {
    return this.checkinRecordRepository.findOneBy({ ID });
  }

  /**
   * 通过客户身份证号查询客户ID
   * @param customerNumber 身份证号
   * @returns 客户ID(数字类型)
   */
  async findCustomerIdByNumber(customerNumber: string): Promise<number | null> {
    try {
      const query = `
        SELECT ID 
        FROM Customer 
        WHERE Customer_Number = ?
      `;
      
      const result = await this.checkinRecordRepository.query(query, [customerNumber]);
      return result && result.length > 0 ? result[0].ID : null;
    } catch (error) {
      this.logger.error(`Error finding customer ID by number: ${error.message}`);
      return null;
    }
  }

  /**
   * 通过客户手机号查询客户ID
   * @param phone 手机号
   * @returns 客户ID(数字类型)
   */
  async findCustomerIdByPhone(phone: string): Promise<number | null> {
    try {
      const query = `
        SELECT c.ID 
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
      `;
      
      const result = await this.checkinRecordRepository.query(query, [phone]);
      return result && result.length > 0 ? result[0].ID : null;
    } catch (error) {
      this.logger.error(`Error finding customer ID by phone: ${error.message}`);
      return null;
    }
  }

  async findByPhone(
    phone: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any[]> {
    console.log('Searching for records with params:', {
      phone,
      startDate,
      endDate,
    });

    let query = `
      SELECT 
        cr.ID,
        cp.Phone as phone,
        cr.Customer_ID as customer_id,
        cr.Checkin_Type_ID,
        ct.Name AS Checkin_Type_Name,
        cr.Quantity,
        cr.Unit_ID,
        cu.Name AS Unit_Name,
        cr.calories,
        DATE_FORMAT(cr.Completion_Time, '%Y-%m-%d %H:%i:%s') as Completion_Time
      FROM 
        Checkin_Record cr
      JOIN 
        Customer c ON cr.Customer_ID = c.ID
      JOIN 
        Customer_Phone cp ON c.ID = cp.Customer_ID
      LEFT JOIN 
        Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
      LEFT JOIN 
        Checkin_Unit cu ON cr.Unit_ID = cu.ID
      WHERE 
        cp.Phone = ?
    `;

    const params = [phone];

    if (startDate && endDate) {
      // 详细记录日期范围
      console.log(`日期范围筛选 - 开始日期: ${startDate}, 结束日期: ${endDate}`);
      
      // 验证日期格式
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        console.error('日期格式无效，期望格式: YYYY-MM-DD');
        // 如果日期格式无效，仍然继续但记录错误
      } else {
        // 添加日期范围限制
        query += ` AND cr.Completion_Time BETWEEN ? AND ?`;
        
        // 转换为完整的日期时间格式
        const startDateTime = `${startDate} 00:00:00`;
        const endDateTime = `${endDate} 23:59:59`;
        
        params.push(startDateTime, endDateTime);
        console.log(`添加日期范围条件: ${startDateTime} 到 ${endDateTime}`);
      }
    } else {
      console.log('未提供日期范围，将返回所有记录');
    }

    query += ` ORDER BY cr.Completion_Time DESC, cr.ID DESC`;

    console.log('Executing query:', query);
    console.log('With parameters:', params);

    return await this.checkinRecordRepository.query(query, params);
  }

  async update(
    id: number,
    checkinRecord: Partial<CheckinRecord>,
  ): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, checkinRecord);
    return this.findOne(id);
  }

  async updateQuantity(
    id: number,
    quantity: number | null,
  ): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, {
      quantity: quantity === undefined ? null : quantity,
    });
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinRecordRepository.delete(id);
  }

  async getFields(): Promise<string[]> {
    const fields = this.checkinRecordRepository.metadata.columns.map(
      (column) => column.propertyName,
    );
    return fields;
  }

  async findRecordByFields(
    phone: string,
    checkinTypeId: number,
    unitId: number,
    date: string,
    customer_id: number,
  ): Promise<number | null> {
    const record = await this.checkinRecordRepository.findOne({
      where: {
        checkinTypeId,
        unitId,
        completionTime: new Date(date),
        customerId: customer_id,
      },
      select: ['ID'],
    });
    return record ? record.ID : null;
  }

  async createRecord(
    phone: string,
    customerId: number,
    checkinTypeId: number,
    quantity: number | null,
    unitId: number,
    date: string,
    inputCalories?: number,
  ): Promise<number | null> {
    try {
      console.log('=== Start Creating Record ===');
      console.log('Input params:', {
        phone,
        customerId,
        checkinTypeId,
        quantity,
        unitId,
        date,
        inputCalories,
      });

      // 如果提供了 calories 值，直接使用
      let calories = inputCalories;

      // 如果没有提供 calories 值，则计算
      if (calories === undefined) {
        // 1. 获取运动类型的 MET 值
        const metQuery = `SELECT Met FROM Checkin_Type WHERE ID = ?`;
        console.log('Executing MET query:', metQuery);
        const metResult = await this.checkinRecordRepository.query(metQuery, [
          checkinTypeId,
        ]);
        console.log('MET query result:', metResult);
        const met = metResult[0]?.Met;
        console.log('MET value:', met, 'Type:', typeof met);

        // 2. 如果有 MET 值，获取用户最新的体重记录
        if (met) {
          const weightQuery = `
            SELECT weight 
            FROM Physical_Exam_Record 
            WHERE Customer_ID = ?
            ORDER BY exam_date DESC 
            LIMIT 1
          `;
          console.log('Executing weight query:', weightQuery);
          const weightResult = await this.checkinRecordRepository.query(
            weightQuery,
            [customerId],
          );
          console.log('Weight query result:', weightResult);
          const weight = weightResult[0]?.weight;
          console.log('Weight value:', weight, 'Type:', typeof weight);

          // 3. 如果有体重记录，计算卡路里消耗
          if (weight && quantity) {
            // 将时间从分钟转换为小时
            const hours = quantity / 60;
            // 卡路里计算公式：MET × 体重 × 时间，不再使用 Math.round
            calories = met * weight * hours;
            console.log('Calories calculation:', {
              met: { value: met, type: typeof met },
              weight: { value: weight, type: typeof weight },
              hours: { value: hours, type: typeof hours },
              calories: { value: calories, type: typeof calories },
              formula: `${met} * ${weight} * ${hours} = ${calories}`,
            });
          } else {
            console.log('Missing data for calories calculation:', {
              weight: { exists: !!weight, value: weight, type: typeof weight },
              quantity: {
                exists: !!quantity,
                value: quantity,
                type: typeof quantity,
              },
            });
          }
        } else {
          console.log('No MET value found for checkinTypeId:', checkinTypeId);
        }
      } else {
        console.log('Using provided calories value:', calories);
      }

      // 4. 创建记录
      const insertQuery = `
        INSERT INTO Checkin_Record (
          Customer_ID,
          Checkin_Type_ID,
          Quantity,
          Unit_ID,
          calories,
          Completion_Time
        ) VALUES (?, ?, ?, ?, ?, ?)
      `;

      const params = [
        customerId,
        checkinTypeId,
        quantity,
        unitId,
        calories,
        new Date(date),
      ];

      console.log('Executing insert query:', insertQuery);
      console.log('Insert parameters:', params);

      const result = await this.checkinRecordRepository.query(
        insertQuery,
        params,
      );
      console.log('Insert result:', result);
      console.log('=== End Creating Record ===');

      // 5. 验证保存的记录
      const verifyQuery = `SELECT * FROM Checkin_Record WHERE ID = ?`;
      const verifyResult = await this.checkinRecordRepository.query(
        verifyQuery,
        [result.insertId],
      );
      console.log('Verification query result:', verifyResult);

      return result.insertId;
    } catch (error) {
      console.error('Error in createRecord:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        params: {
          phone,
          customerId,
          checkinTypeId,
          quantity,
          unitId,
          date,
          inputCalories,
        },
      });
      throw error;
    }
  }

  async updateRecordById(
    id: number,
    phone: string,
    customerId: number,
    checkinTypeId: number,
    quantity: number | null,
    unitId: number,
    date: string,
    inputCalories?: number,
  ): Promise<CheckinRecord> {
    try {
      this.logger.log(`Updating checkin record with ID: ${id}`);

      const existingRecord = await this.findOne(id);
      if (!existingRecord) {
        throw new Error(`Record with ID ${id} not found`);
      }

      // 如果提供了 calories 值，直接使用
      let calories = inputCalories;

      // 如果没有提供 calories 值，则计算
      if (calories === undefined && quantity !== null) {
        // 1. 获取运动类型的 MET 值
        const metQuery = `SELECT Met FROM Checkin_Type WHERE ID = ?`;
        const metResult = await this.checkinRecordRepository.query(metQuery, [
          checkinTypeId,
        ]);
        const met = metResult[0]?.Met;

        // 2. 如果有 MET 值，获取用户最新的体重记录
        if (met) {
          const weightQuery = `
            SELECT weight 
            FROM Physical_Exam_Record 
            WHERE Customer_ID = ?
            ORDER BY exam_date DESC 
            LIMIT 1
          `;
          const weightResult = await this.checkinRecordRepository.query(
            weightQuery,
            [customerId],
          );
          const weight = weightResult[0]?.weight;

          // 3. 如果有体重记录，计算卡路里消耗
          if (weight && quantity) {
            // 将时间从分钟转换为小时
            const hours = quantity / 60;
            // 卡路里计算公式：MET × 体重 × 时间
            calories = met * weight * hours;
          }
        }
      }

      // 更新记录
      const recordToUpdate = {
        ID: id,
        customerId,
        checkinTypeId,
        quantity: quantity === undefined ? existingRecord.quantity : quantity,
        unitId,
        calories: calories === undefined ? existingRecord.calories : calories,
        completionTime: new Date(date),
      };

      return await this.update(id, recordToUpdate);
    } catch (error) {
      this.logger.error(`Error updating record with ID ${id}:`, error);
      throw error;
    }
  }
}
