import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerMedicalHistory } from './entities/medical-history.entity';
import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';
import { DictionaryService } from '../dictionary/dictionary.service';

@Injectable()
export class MedicalHistoryService {
  private readonly logger = new Logger(MedicalHistoryService.name);

  constructor(
    @InjectRepository(CustomerMedicalHistory)
    private readonly medicalHistoryRepository: Repository<CustomerMedicalHistory>,
    private readonly dictionaryService: DictionaryService,
  ) {}

  // 创建既往病史记录
  async create(createDto: CreateMedicalHistoryDto): Promise<CustomerMedicalHistory> {
    // 验证字典ID是否存在
    const dictionaryId = createDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    const medicalHistory = this.medicalHistoryRepository.create(createDto);
    return this.medicalHistoryRepository.save(medicalHistory);
  }

  // 更新既往病史记录
  async update(updateDto: UpdateMedicalHistoryDto): Promise<CustomerMedicalHistory> {
    const { historyId, ...updateData } = updateDto;

    // 验证记录是否存在
    const medicalHistory = await this.medicalHistoryRepository.findOne({
      where: { historyId },
    });

    if (!medicalHistory) {
      throw new NotFoundException(`既往病史记录 #${historyId} 不存在`);
    }

    // 验证字典ID是否存在
    const dictionaryId = updateDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    // 更新记录
    Object.assign(medicalHistory, updateData);
    return this.medicalHistoryRepository.save(medicalHistory);
  }

  // 删除既往病史记录
  async delete(id: string): Promise<void> {
    const result = await this.medicalHistoryRepository.delete({ historyId: +id });
    
    if (result.affected === 0) {
      throw new NotFoundException(`既往病史记录 #${id} 不存在`);
    }
  }

  // 获取客户的所有既往病史记录（包含操作人信息）
  async findAllByCustomerId(customerId: string, dictId?: string): Promise<any[]> {
    let query = `
      SELECT m.*, d.name as dict_name, u.name as operator_name, sp.Name as role_name
      FROM Customer_Medical_History m
      LEFT JOIN Dictionary d ON m.dict_id = d.ID
      LEFT JOIN User u ON m.operator_id = u.ID
      LEFT JOIN Staff_Position sp ON u.PositionID = sp.ID
      WHERE m.customer_id = ?
    `;
    
    const params: any[] = [customerId];
    
    // 如果指定了dictId，添加过滤条件
    if (dictId) {
      query += ` AND m.dict_id = ?`;
      params.push(dictId);
    }
    
    query += ` ORDER BY m.create_time DESC`;
    
    return this.medicalHistoryRepository.query(query, params);
  }

  // 获取客户的既往病史记录
  async findByCustomerId(customerId: string): Promise<CustomerMedicalHistory[]> {
    return this.medicalHistoryRepository.find({
      where: { customerId: +customerId },
      order: { createTime: 'DESC' }
    });
  }
} 