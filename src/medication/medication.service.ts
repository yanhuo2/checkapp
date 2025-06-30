import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerMedication } from './entities/medication.entity';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';
import { DictionaryService } from '../dictionary/dictionary.service';

@Injectable()
export class MedicationService {
  private readonly logger = new Logger(MedicationService.name);

  constructor(
    @InjectRepository(CustomerMedication)
    private readonly medicationRepository: Repository<CustomerMedication>,
    private readonly dictionaryService: DictionaryService,
  ) {}

  // 创建用药信息记录
  async create(createDto: CreateMedicationDto): Promise<CustomerMedication> {
    // 验证字典ID是否存在
    const dictionaryId = createDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    const medication = this.medicationRepository.create(createDto);
    return this.medicationRepository.save(medication);
  }

  // 更新用药信息记录
  async update(updateDto: UpdateMedicationDto): Promise<CustomerMedication> {
    const { medicationId, ...updateData } = updateDto;

    // 验证记录是否存在
    const medication = await this.medicationRepository.findOne({
      where: { medicationId },
    });

    if (!medication) {
      throw new NotFoundException(`用药信息记录 #${medicationId} 不存在`);
    }

    // 验证字典ID是否存在
    const dictionaryId = updateDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    // 更新记录
    Object.assign(medication, updateData);
    return this.medicationRepository.save(medication);
  }

  // 删除用药信息记录
  async delete(id: string): Promise<void> {
    const result = await this.medicationRepository.delete({ medicationId: +id });
    
    if (result.affected === 0) {
      throw new NotFoundException(`用药信息记录 #${id} 不存在`);
    }
  }

  // 获取客户的所有用药信息记录（包含操作人信息）
  async findAllByCustomerId(customerId: string, dictId?: string): Promise<any[]> {
    let query = `
      SELECT m.*, d.name as dict_name, u.name as operator_name, sp.Name as role_name
      FROM Customer_Medication m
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
    
    return this.medicationRepository.query(query, params);
  }

  // 获取客户的用药信息记录
  async findByCustomerId(customerId: string): Promise<CustomerMedication[]> {
    return this.medicationRepository.find({
      where: { customerId: +customerId },
      order: { createTime: 'DESC' }
    });
  }

  // 根据ID查找用药信息记录
  async findById(id: number): Promise<CustomerMedication> {
    const record = await this.medicationRepository.findOne({
      where: { medicationId: id },
      relations: ['dictionary'],
    });

    if (!record) {
      throw new NotFoundException(`用药信息记录 ${id} 不存在`);
    }

    return record;
  }
} 