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
          f.role_id as f_roleId,
          f.staff_id as f_staffId, 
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
          ds.name as statusName,
          sp.Name as roleName,
          u.Name as staffName
        FROM Followup f
        LEFT JOIN Customer c ON f.customer_id = c.ID
        LEFT JOIN Customer_Phone cp ON f.customer_id = cp.Customer_ID
        LEFT JOIN Followup_Dictionary dt ON f.dict_id = dt.id AND dt.category = 'FOLLOWUP_TYPE'
        LEFT JOIN Followup_Dictionary ds ON f.status_dict_id = ds.id AND ds.category = 'FOLLOWUP_STATUS'
        LEFT JOIN Staff_Position sp ON f.role_id = sp.ID
        LEFT JOIN User u ON f.staff_id = u.ID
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
          roleId: f.f_roleId,
          staffId: f.f_staffId,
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
          statusName: f.statusName,
          roleName: f.roleName,
          staffName: f.staffName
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
          f.role_id as f_roleId,
          f.staff_id as f_staffId,  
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
          ds.name as statusName,
          sp.Name as roleName,
          u.Name as staffName
        FROM Followup f
        LEFT JOIN Customer c ON f.customer_id = c.ID
        LEFT JOIN Customer_Phone cp ON f.customer_id = cp.Customer_ID
        LEFT JOIN Followup_Dictionary dt ON f.dict_id = dt.id AND dt.category = 'FOLLOWUP_TYPE'
        LEFT JOIN Followup_Dictionary ds ON f.status_dict_id = ds.id AND ds.category = 'FOLLOWUP_STATUS'
        LEFT JOIN Staff_Position sp ON f.role_id = sp.ID
        LEFT JOIN User u ON f.staff_id = u.ID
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
          roleId: f.f_roleId,
          staffId: f.f_staffId,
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
          statusName: f.statusName,
          roleName: f.roleName,
          staffName: f.staffName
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

  // 获取所有角色
  async getAllRoles(): Promise<any[]> {
    try {
      // 从Staff_Position表获取所有角色
      const query = `
        SELECT ID, Name
        FROM Staff_Position
        ORDER BY Name
      `;
      
      const roles = await this.followupRepository.query(query);
      return roles;
    } catch (error) {
      console.error('获取角色列表失败:', error);
      throw new Error('获取角色列表失败');
    }
  }

  // 根据角色ID获取人员列表
  async getStaffByRoleId(roleId: number): Promise<any[]> {
    try {
      // 使用User表的PositionID字段关联角色，而不是使用不存在的User_Position表
      const query = `
        SELECT 
          u.ID, 
          u.Name,
          u.PositionID
        FROM 
          User u
        WHERE 
          u.PositionID = ?
        ORDER BY 
          u.Name ASC
      `;
      
      const staff = await this.followupRepository.query(query, [roleId]);
      return staff;
    } catch (error) {
      console.error('根据角色ID获取人员失败:', error);
      throw new Error('根据角色ID获取人员失败');
    }
  }

  // 获取所有人员
  async getAllStaff(): Promise<any[]> {
    try {
      const staff = await this.followupRepository.query(`
        SELECT u.ID, u.Name, u.Phone, sp.Name as PositionName 
        FROM User u
        LEFT JOIN Staff_Position sp ON u.PositionID = sp.ID
        WHERE u.Enable = 1
        ORDER BY u.Name
      `);
      return staff;
    } catch (error) {
      console.error('获取所有人员失败:', error);
      return [];
    }
  }

  // 获取客户的随访记录详情
  async getFollowupDetailsByCustomerId(
    customerId: number,
    typeId?: number,
    statusId?: number,
    roleId?: number,
    role?: string,
    dateStart?: string,
    dateEnd?: string,
  ): Promise<FollowupResponseDto[]> {
    try {
      // 构建查询条件
      const conditions = [];
      const params = [];

      conditions.push('f.customer_id = ?');
      params.push(customerId);

      if (typeId) {
        conditions.push('f.dict_id = ?');
        params.push(typeId);
      }

      if (statusId) {
        conditions.push('f.status_dict_id = ?');
        params.push(statusId);
      }

      if (roleId) {
        conditions.push('f.role_id = ?');
        params.push(roleId);
      } else if (role) {
        conditions.push('(f.followup_role LIKE ? OR sp.Name LIKE ?)');
        params.push(`%${role}%`, `%${role}%`);
      }

      if (dateStart) {
        conditions.push('f.followup_date >= ?');
        params.push(dateStart);
      }

      if (dateEnd) {
        conditions.push('f.followup_date <= ?');
        params.push(dateEnd);
      }

      // 构建SQL查询
      const query = `
        SELECT 
          f.*,
          fd1.name AS followup_type_name,
          fd2.name AS status_name,
          c.Name AS customer_name,
          cp.Phone AS customer_phone,
          sp.Name AS role_name,
          u.Name AS staff_name
        FROM 
          Followup f
        LEFT JOIN 
          Followup_Dictionary fd1 ON f.dict_id = fd1.id
        LEFT JOIN 
          Followup_Dictionary fd2 ON f.status_dict_id = fd2.id
        LEFT JOIN 
          Customer c ON f.customer_id = c.ID
        LEFT JOIN 
          Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN 
          Staff_Position sp ON f.role_id = sp.ID
        LEFT JOIN 
          User u ON f.staff_id = u.ID
        WHERE 
          ${conditions.join(' AND ')}
        ORDER BY 
          f.followup_date DESC, f.ID DESC
      `;

      // 执行查询
      const followups = await this.followupRepository.query(query, params);

      // 转换为DTO
      return followups.map(followup => {
        const dto = new FollowupResponseDto();
        Object.assign(dto, {
          ID: followup.ID,
          customerId: followup.customer_id,
          dictId: followup.dict_id,
          followupRole: followup.followup_role,
          roleId: followup.role_id,
          roleName: followup.role_name,
          staffId: followup.staff_id,
          staffName: followup.staff_name,
          followupDate: followup.followup_date,
          content: followup.content,
          nextFollowupDate: followup.next_followup_date,
          statusDictId: followup.status_dict_id,
          operatorAt: followup.operator_at,
          operatorBy: followup.operator_by,
          createTime: followup.create_time,
          updateTime: followup.update_time,
          customerName: followup.customer_name,
          customerPhone: followup.customer_phone,
          followupTypeName: followup.followup_type_name,
          statusName: followup.status_name,
        });
        return dto;
      });
    } catch (error) {
      console.error('获取随访记录详情失败:', error);
      throw new Error('获取随访记录详情失败');
    }
  }
} 