import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Followup } from './followup.entity';
import { FollowupDictionary } from './followup-dictionary.entity';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';

@Injectable()
export class FollowupService {
  constructor(
    @InjectRepository(Followup)
    private followupRepository: Repository<Followup>,
    @InjectRepository(FollowupDictionary)
    private dictionaryRepository: Repository<FollowupDictionary>,
  ) {}

  async create(createFollowupDto: CreateFollowupDto): Promise<Followup> {
    // 检查customerId是否为null或undefined
    if (createFollowupDto.customerId === null || createFollowupDto.customerId === undefined) {
      throw new BadRequestException('客户ID不能为空');
    }
    
    const followup = this.followupRepository.create(createFollowupDto);
    return this.followupRepository.save(followup);
  }

  async findAll(): Promise<Followup[]> {
    return this.followupRepository.find({
      order: { followupDate: 'DESC' },
    });
  }

  async findAllWithDetails(): Promise<FollowupResponseDto[]> {
    try {
      // 使用原生SQL查询
      const followups = await this.followupRepository.query(`
        SELECT 
          f.ID as f_ID, 
          f.customer_id as f_customerId, 
          f.dict_id as f_dictId, 
          f.followup_role as f_followupRole, 
          f.followup_date as f_followupDate, 
          f.content as f_content, 
          f.next_followup_date as f_nextFollowupDate, 
          f.status_dict_id as f_statusDictId, 
          f.operator_at as f_operatorAt, 
          f.operator_by as f_operatorBy, 
          f.create_time as f_createTime, 
          f.update_time as f_updateTime,
          c.name as customerName,
          cp.Phone as customerPhone,
          dt.name as followupTypeName,
          ds.name as statusName
        FROM Followup f
        LEFT JOIN Customer c ON f.customer_id = c.ID
        LEFT JOIN Customer_Phone cp ON f.customer_id = cp.Customer_ID
        LEFT JOIN Followup_Dictionary dt ON f.dict_id = dt.id AND dt.category = 'FOLLOWUP_TYPE'
        LEFT JOIN Followup_Dictionary ds ON f.status_dict_id = ds.id AND ds.category = 'FOLLOWUP_STATUS'
        ORDER BY f.followup_date DESC
      `);

      // 如果没有找到记录，返回空数组
      if (!followups || followups.length === 0) {
        return [];
      }

      // 映射结果
      return followups.map(f => {
        return {
          ID: f.f_ID,
          customerId: f.f_customerId,
          dictId: f.f_dictId,
          followupRole: f.f_followupRole,
          followupDate: f.f_followupDate,
          content: f.f_content,
          nextFollowupDate: f.f_nextFollowupDate,
          statusDictId: f.f_statusDictId,
          operatorAt: f.f_operatorAt,
          operatorBy: f.f_operatorBy,
          createTime: f.f_createTime,
          updateTime: f.f_updateTime,
          customerName: f.customerName,
          customerPhone: f.customerPhone,
          followupTypeName: f.followupTypeName,
          statusName: f.statusName
        };
      });
    } catch (error) {
      console.error('查询所有随访记录失败:', error);
      return [];
    }
  }

  async findByCustomerId(customerId: number): Promise<Followup[]> {
    return this.followupRepository.find({
      where: { customerId },
      order: { followupDate: 'DESC' },
    });
  }

  async findByCustomerIdWithDetails(customerId: number): Promise<FollowupResponseDto[]> {
    try {
      console.log(`查询客户ID为 ${customerId} 的随访记录`);
      
      // 检查客户ID是否存在
      console.log(`检查客户ID ${customerId} 是否存在`);
      const customerExists = await this.followupRepository.query(`
        SELECT COUNT(*) as count FROM Customer WHERE ID = ?
      `, [customerId]);
      console.log(`客户检查结果: ${JSON.stringify(customerExists)}`);
      
      if (customerExists[0].count === 0) {
        console.log(`客户ID ${customerId} 不存在`);
        return [];
      }
      
      // 检查是否有随访记录
      console.log(`检查客户ID ${customerId} 是否有随访记录`);
      const followupExists = await this.followupRepository.query(`
        SELECT COUNT(*) as count FROM Followup WHERE customer_id = ?
      `, [customerId]);
      console.log(`随访记录检查结果: ${JSON.stringify(followupExists)}`);
      
      if (followupExists[0].count === 0) {
        console.log(`客户ID ${customerId} 没有随访记录`);
        return [];
      }
      
      // 直接使用原生SQL查询，避免ORM关联查询可能存在的问题
      console.log(`执行随访记录查询，客户ID: ${customerId}`);
      const followups = await this.followupRepository.query(`
        SELECT 
          f.ID as f_ID, 
          f.customer_id as f_customerId, 
          f.dict_id as f_dictId, 
          f.followup_role as f_followupRole, 
          f.followup_date as f_followupDate, 
          f.content as f_content, 
          f.next_followup_date as f_nextFollowupDate, 
          f.status_dict_id as f_statusDictId, 
          f.operator_at as f_operatorAt, 
          f.operator_by as f_operatorBy, 
          f.create_time as f_createTime, 
          f.update_time as f_updateTime,
          c.name as customerName,
          cp.Phone as customerPhone,
          dt.name as followupTypeName,
          ds.name as statusName
        FROM Followup f
        LEFT JOIN Customer c ON f.customer_id = c.ID
        LEFT JOIN Customer_Phone cp ON f.customer_id = cp.Customer_ID
        LEFT JOIN Followup_Dictionary dt ON f.dict_id = dt.id AND dt.category = 'FOLLOWUP_TYPE'
        LEFT JOIN Followup_Dictionary ds ON f.status_dict_id = ds.id AND ds.category = 'FOLLOWUP_STATUS'
        WHERE f.customer_id = ?
        ORDER BY f.followup_date DESC
      `, [customerId]);
      
      console.log(`查询结果: ${JSON.stringify(followups)}`);

      // 如果没有找到记录，返回空数组
      if (!followups || followups.length === 0) {
        console.log(`未找到客户ID为 ${customerId} 的随访记录`);
        return [];
      }

      // 映射结果
      const result = followups.map(f => {
        return {
          ID: f.f_ID,
          customerId: f.f_customerId,
          dictId: f.f_dictId,
          followupRole: f.f_followupRole,
          followupDate: f.f_followupDate,
          content: f.f_content,
          nextFollowupDate: f.f_nextFollowupDate,
          statusDictId: f.f_statusDictId,
          operatorAt: f.f_operatorAt,
          operatorBy: f.f_operatorBy,
          createTime: f.f_createTime,
          updateTime: f.f_updateTime,
          customerName: f.customerName,
          customerPhone: f.customerPhone,
          followupTypeName: f.followupTypeName,
          statusName: f.statusName
        };
      });
      
      console.log(`最终返回结果: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      console.error('查询客户随访记录失败:', error);
      return [];
    }
  }

  async findOne(id: number): Promise<Followup> {
    const followup = await this.followupRepository.findOne({ where: { ID: id } });
    if (!followup) {
      throw new NotFoundException(`随访记录ID:${id}不存在`);
    }
    return followup;
  }

  async update(id: number, updateFollowupDto: UpdateFollowupDto): Promise<Followup> {
    const followup = await this.findOne(id);
    Object.assign(followup, updateFollowupDto);
    return this.followupRepository.save(followup);
  }

  async remove(id: number): Promise<void> {
    const result = await this.followupRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`随访记录ID:${id}不存在`);
    }
  }

  async getDictionaryByCategory(category: string): Promise<FollowupDictionary[]> {
    return this.dictionaryRepository.find({
      where: { category },
      order: { sortOrder: 'ASC' }
    });
  }
} 