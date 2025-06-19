import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinGoal } from './entities/checkin-goal.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Customer } from '../customer/entities/customer.entity';
import { CreateCheckinGoalDto } from './dto/create-checkin-goal.dto';
import { UpdateCheckinGoalDto } from './dto/update-checkin-goal.dto';

@Injectable()
export class CheckinGoalService {
  constructor(
    @InjectRepository(CheckinGoal)
    private readonly checkinGoalRepository: Repository<CheckinGoal>,
    @InjectRepository(CheckinType)
    private readonly checkinTypeRepository: Repository<CheckinType>,
    @InjectRepository(CheckinUnit)
    private readonly checkinUnitRepository: Repository<CheckinUnit>,
    @InjectRepository(CheckinInterval)
    private readonly checkinIntervalRepository: Repository<CheckinInterval>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(
    createCheckinGoalDto: CreateCheckinGoalDto,
  ): Promise<CheckinGoal> {
    try {
      let customerId;
      
      // 如果直接提供了customerId，优先使用
      if (createCheckinGoalDto.customerId) {
        console.log('使用提供的客户ID:', createCheckinGoalDto.customerId);
        
        // 检查customerId是否为纯数字
        const isNumeric = /^\d+$/.test(createCheckinGoalDto.customerId);
        
        // 根据customerId的格式选择不同的查询方式
        let customerCheck;
        if (isNumeric) {
          // 如果是纯数字，优先按ID查询
          const customerIdQuery = `
            SELECT ID FROM Customer WHERE ID = ? LIMIT 1
          `;
          customerCheck = await this.customerRepository.query(customerIdQuery, [createCheckinGoalDto.customerId]);
          
          // 如果按ID查询不到，再尝试按Customer_Number查询
          if (!customerCheck || customerCheck.length === 0) {
            const customerNumberQuery = `
              SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1
            `;
            customerCheck = await this.customerRepository.query(customerNumberQuery, [createCheckinGoalDto.customerId]);
          }
        } else {
          // 如果不是纯数字，按Customer_Number查询
          const customerNumberQuery = `
            SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1
          `;
          customerCheck = await this.customerRepository.query(customerNumberQuery, [createCheckinGoalDto.customerId]);
        }
        
        if (!customerCheck || customerCheck.length === 0) {
          throw new NotFoundException(
            `Customer with ID ${createCheckinGoalDto.customerId} not found`,
          );
        }
        
        customerId = customerCheck[0].ID;
        console.log('找到客户记录，ID:', customerId);
      } else {
        // 没有提供customerId，通过手机号查找客户
        const customerQuery = `
          SELECT c.ID 
          FROM Customer c
          JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE cp.Phone = ?
          LIMIT 1
        `;
        
        const customerResult = await this.customerRepository.query(customerQuery, [createCheckinGoalDto.phone]);

        if (!customerResult || customerResult.length === 0) {
          throw new NotFoundException(
            `Customer with phone ${createCheckinGoalDto.phone} not found`,
          );
        }
        
        customerId = customerResult[0].ID;
      }

      // 验证 CheckinType 是否存在
      const checkinType = await this.checkinTypeRepository.findOne({
        where: { ID: createCheckinGoalDto.checkinTypeId },
      });
      if (!checkinType) {
        throw new NotFoundException(
          `CheckinType with ID ${createCheckinGoalDto.checkinTypeId} not found`,
        );
      }

      // 验证 CheckinUnit 是否存在
      const checkinUnit = await this.checkinUnitRepository.findOne({
        where: { ID: createCheckinGoalDto.unitId },
      });
      if (!checkinUnit) {
        throw new NotFoundException(
          `CheckinUnit with ID ${createCheckinGoalDto.unitId} not found`,
        );
      }

      // 验证 CheckinInterval 是否存在
      const checkinInterval = await this.checkinIntervalRepository.findOne({
        where: { ID: createCheckinGoalDto.intervalId },
      });
      if (!checkinInterval) {
        throw new NotFoundException(
          `CheckinInterval with ID ${createCheckinGoalDto.intervalId} not found`,
        );
      }

      // 创建打卡目标，使用客户的真实 ID
      const checkinGoal = new CheckinGoal();
      checkinGoal.customerId = customerId; // 使用从数据库查询到的 ID
      checkinGoal.checkinTypeId = createCheckinGoalDto.checkinTypeId;
      checkinGoal.quantity = createCheckinGoalDto.quantity;
      checkinGoal.unitId = createCheckinGoalDto.unitId;
      checkinGoal.intervalId = createCheckinGoalDto.intervalId;
      checkinGoal.comparisonOperator =
        createCheckinGoalDto.comparisonOperator || '>=';
      checkinGoal.isQuantityRequired =
        createCheckinGoalDto.isQuantityRequired ?? true;

      console.log('Creating checkin goal with data:', {
        customerId: checkinGoal.customerId,
        checkinTypeId: checkinGoal.checkinTypeId,
        quantity: checkinGoal.quantity,
      });

      return this.checkinGoalRepository.save(checkinGoal);
    } catch (error) {
      console.error('Error creating checkin goal:', error);
      throw error;
    }
  }

  async findAll(): Promise<CheckinGoal[]> {
    return this.checkinGoalRepository.find({
      relations: ['customer', 'checkinType', 'unit', 'interval'],
    });
  }

  async findOne(ID: number): Promise<CheckinGoal> {
    // 使用自定义查询来避免字段命名问题
    const query = `
      SELECT 
        cg.ID,
        cg.Customer_ID,
        cg.Checkin_Type_ID,
        cg.Quantity,
        cg.Unit_ID,
        cg.Interval_ID,
        cg.comparison_operator,
        cg.is_quantity_required,
        c.Name as CustomerName,
        ct.Name as CheckinTypeName,
        ct.Icon,
        ct.Met,
        cu.Name as UnitName,
        ci.Name as IntervalName
      FROM Checkin_Goal cg
      JOIN Customer c ON cg.Customer_ID = c.ID
      LEFT JOIN Checkin_Type ct ON ct.ID = cg.Checkin_Type_ID
      LEFT JOIN Checkin_Unit cu ON cu.ID = cg.Unit_ID
      LEFT JOIN Checkin_Interval ci ON ci.ID = cg.Interval_ID
      WHERE cg.ID = ?
    `;

    const result = await this.checkinGoalRepository.query(query, [ID]);
    
    if (!result || result.length === 0) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }
    
    const goalData = result[0];
    
    // 手动创建返回对象，避免ORM映射问题
    const checkinGoal = new CheckinGoal();
    checkinGoal.ID = goalData.ID;
    checkinGoal.customerId = goalData.Customer_ID;
    checkinGoal.checkinTypeId = goalData.Checkin_Type_ID;
    checkinGoal.quantity = goalData.Quantity;
    checkinGoal.unitId = goalData.Unit_ID;
    checkinGoal.intervalId = goalData.Interval_ID;
    checkinGoal.comparisonOperator = goalData.comparison_operator;
    checkinGoal.isQuantityRequired = goalData.is_quantity_required;
    
    // 手动加载关联对象
    if (goalData.CheckinTypeName) {
      const checkinType = new CheckinType();
      checkinType.ID = goalData.Checkin_Type_ID;
      checkinType.name = goalData.CheckinTypeName;
      checkinType.icon = goalData.Icon;
      checkinType.met = goalData.Met;
      checkinGoal.checkinType = checkinType;
    }

    if (goalData.UnitName) {
      const checkinUnit = new CheckinUnit();
      checkinUnit.ID = goalData.Unit_ID;
      checkinUnit.name = goalData.UnitName;
      checkinGoal.unit = checkinUnit;
    }

    if (goalData.IntervalName) {
      const checkinInterval = new CheckinInterval();
      checkinInterval.ID = goalData.Interval_ID;
      checkinInterval.name = goalData.IntervalName;
      checkinGoal.interval = checkinInterval;
    }

    return checkinGoal;
  }

  async update(
    ID: number,
    updateCheckinGoalDto: UpdateCheckinGoalDto,
  ): Promise<CheckinGoal> {
    console.log('=== UPDATE OPERATION START ===');
    console.log('1. Received update request for ID:', ID);
    console.log(
      '2. Update DTO:',
      JSON.stringify(updateCheckinGoalDto, null, 2),
    );

    const checkinGoal = await this.findOne(ID);
    if (!checkinGoal) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }

    console.log(
      '3. Found original checkinGoal:',
      JSON.stringify(checkinGoal, null, 2),
    );

    // 如果提供了customerId，验证它是否存在
    let customerId = checkinGoal.customerId; // 默认使用原来的customerId
    if (updateCheckinGoalDto.customerId) {
      console.log('4. Validating customerId:', updateCheckinGoalDto.customerId);
      
      // 检查customerId是否为纯数字
      const isNumeric = /^\d+$/.test(updateCheckinGoalDto.customerId);
      
      // 根据customerId的格式选择不同的查询方式
      let customerCheck;
      if (isNumeric) {
        // 如果是纯数字，优先按ID查询
        const customerIdQuery = `
          SELECT ID FROM Customer WHERE ID = ? LIMIT 1
        `;
        customerCheck = await this.customerRepository.query(customerIdQuery, [updateCheckinGoalDto.customerId]);
        
        // 如果按ID查询不到，再尝试按Customer_Number查询
        if (!customerCheck || customerCheck.length === 0) {
          const customerNumberQuery = `
            SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1
          `;
          customerCheck = await this.customerRepository.query(customerNumberQuery, [updateCheckinGoalDto.customerId]);
        }
      } else {
        // 如果不是纯数字，按Customer_Number查询
        const customerNumberQuery = `
          SELECT ID FROM Customer WHERE Customer_Number = ? LIMIT 1
        `;
        customerCheck = await this.customerRepository.query(customerNumberQuery, [updateCheckinGoalDto.customerId]);
      }
      
      if (!customerCheck || customerCheck.length === 0) {
        throw new NotFoundException(
          `Customer with ID ${updateCheckinGoalDto.customerId} not found`,
        );
      }
      
      customerId = customerCheck[0].ID;
      console.log('5. Found valid customer, ID:', customerId);
    }

    // 验证 CheckinType 是否存在
    if (updateCheckinGoalDto.checkinTypeId) {
      console.log(
        '6. Validating checkinTypeId:',
        updateCheckinGoalDto.checkinTypeId,
      );
      const checkinType = await this.checkinTypeRepository.findOne({
        where: { ID: updateCheckinGoalDto.checkinTypeId },
      });
      if (!checkinType) {
        throw new NotFoundException(
          `CheckinType with ID ${updateCheckinGoalDto.checkinTypeId} not found`,
        );
      }
      console.log(
        '7. Found valid checkinType:',
        JSON.stringify(checkinType, null, 2),
      );
    }

    // 验证 CheckinUnit 是否存在
    if (updateCheckinGoalDto.unitId) {
      console.log('8. Validating unitId:', updateCheckinGoalDto.unitId);
      const checkinUnit = await this.checkinUnitRepository.findOne({
        where: { ID: updateCheckinGoalDto.unitId },
      });
      if (!checkinUnit) {
        throw new NotFoundException(
          `CheckinUnit with ID ${updateCheckinGoalDto.unitId} not found`,
        );
      }
      console.log(
        '9. Found valid checkinUnit:',
        JSON.stringify(checkinUnit, null, 2),
      );
    }

    // 验证 CheckinInterval 是否存在
    if (updateCheckinGoalDto.intervalId) {
      console.log('10. Validating intervalId:', updateCheckinGoalDto.intervalId);
      const checkinInterval = await this.checkinIntervalRepository.findOne({
        where: { ID: updateCheckinGoalDto.intervalId },
      });
      if (!checkinInterval) {
        throw new NotFoundException(
          `CheckinInterval with ID ${updateCheckinGoalDto.intervalId} not found`,
        );
      }
      console.log(
        '11. Found valid checkinInterval:',
        JSON.stringify(checkinInterval, null, 2),
      );
    }

    try {
      // 使用 queryBuilder 进行更新
      await this.checkinGoalRepository
        .createQueryBuilder()
        .update(CheckinGoal)
        .set({
          customerId: customerId, // 添加customerId
          checkinTypeId: updateCheckinGoalDto.checkinTypeId,
          quantity: updateCheckinGoalDto.quantity,
          unitId: updateCheckinGoalDto.unitId,
          intervalId: updateCheckinGoalDto.intervalId,
          comparisonOperator: updateCheckinGoalDto.comparisonOperator,
          isQuantityRequired: updateCheckinGoalDto.isQuantityRequired,
        })
        .where('ID = :id', { id: ID })
        .execute();

      console.log('12. Update executed');

      // 重新获取更新后的实体（包含关联关系）
      const result = await this.findOne(ID);
      console.log('13. Final result:', JSON.stringify(result, null, 2));
      console.log('=== UPDATE OPERATION END ===');
      return result;
    } catch (error) {
      console.error('Error during update operation:', error);
      throw error;
    }
  }

  async remove(ID: number): Promise<void> {
    const result = await this.checkinGoalRepository.delete(ID);
    if (result.affected === 0) {
      throw new NotFoundException(`CheckinGoal with ID ${ID} not found`);
    }
  }

  async findByPhoneAndType(
    phone: string,
    checkinTypeId: number,
  ): Promise<CheckinGoal> {
    const query = `
      SELECT cg.*
      FROM Checkin_Goal cg
      JOIN Customer c ON cg.Customer_ID = c.ID
      JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
      WHERE cp.Phone = ? AND cg.Checkin_Type_ID = ?
      LIMIT 1
    `;
    
    const results = await this.checkinGoalRepository.query(query, [phone, checkinTypeId]);
    
    if (!results || results.length === 0) {
      return null;
    }
    
    return results[0];
  }

  async findByPhone(phone: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          cg.ID,
          cp.Phone as phone,
          cg.Customer_ID,
          cg.Checkin_Type_ID,
          cg.Quantity,
          cg.Unit_ID,
          cg.Interval_ID,
          cg.comparison_operator,
          cg.is_quantity_required,
          ct.Name as Checkin_Type_Name,
          ct.Icon as Icon,
          ct.Met as Met,
          cu.Name as Unit_Name,
          ci.Name as Interval_Name
        FROM Checkin_Goal cg
        JOIN Customer c ON cg.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Checkin_Type ct ON ct.ID = cg.Checkin_Type_ID
        LEFT JOIN Checkin_Unit cu ON cu.ID = cg.Unit_ID
        LEFT JOIN Checkin_Interval ci ON ci.ID = cg.Interval_ID
        WHERE cp.Phone = ?
        ORDER BY cg.ID DESC
      `;

      const results = await this.checkinGoalRepository.query(query, [phone]);

      if (!results || results.length === 0) {
        console.log(`No goals found for phone: ${phone}`);
        return [];
      }

      console.log(`Found ${results.length} goals for phone: ${phone}`);
      return results;
    } catch (error) {
      console.error('Error in findByPhone:', error);
      throw error;
    }
  }
}
