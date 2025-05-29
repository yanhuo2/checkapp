import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerMedicalHistory } from './entities/medical-history.entity';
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
  async create(createDto: any): Promise<CustomerMedicalHistory> {
    // 处理从前端传入的数据
    // 如果收到的是旧格式数据（包含historyType和name字段）
    if (createDto.historyType !== undefined && createDto.dictId === undefined) {
      // 根据historyType查找或创建对应的字典记录
      const historyTypeStr = createDto.historyType.toString();
      const historyName = createDto.name || '未指定病史名称';
      
      const dictionaryItem = await this.dictionaryService.findOrCreate({
        type: 'MEDICAL_HISTORY',
        key: historyTypeStr,
        value: historyName,
      });
      
      // 创建兼容新格式的DTO
      const newRecord = this.medicalHistoryRepository.create({
        customerId: createDto.customerId,
        dictId: dictionaryItem.id,
        // 优先使用name字段作为content的值，而不是remark
        content: createDto.name || '未指定病史名称',
        operator: createDto.operator || '系统',
      });

      return this.medicalHistoryRepository.save(newRecord);
    }
    
    // 如果是新格式数据，直接处理
    // 验证字典ID是否存在
    const dictionary = await this.dictionaryService.findById(createDto.dictId);
    if (!dictionary) {
      throw new NotFoundException(`字典ID ${createDto.dictId} 不存在`);
    }

    const newRecord = this.medicalHistoryRepository.create({
      customerId: createDto.customerId,
      dictId: createDto.dictId,
      content: createDto.content,
      operator: createDto.operator || '系统',
    });

    return this.medicalHistoryRepository.save(newRecord);
  }

  // 更新既往病史记录
  async update(
    updateDto: UpdateMedicalHistoryDto,
  ): Promise<CustomerMedicalHistory> {
    const existingRecord = await this.medicalHistoryRepository.findOne({
      where: { historyId: updateDto.historyId },
    });

    if (!existingRecord) {
      throw new NotFoundException(`既往病史记录 ${updateDto.historyId} 不存在`);
    }

    // 处理旧格式数据
    if (updateDto.historyType !== undefined && updateDto.dictId === undefined) {
      // 根据historyType查找或创建对应的字典记录
      const historyTypeStr = updateDto.historyType.toString();
      const historyName = updateDto.name || existingRecord.content || '未指定病史名称';
      
      const dictionaryItem = await this.dictionaryService.findOrCreate({
        type: 'MEDICAL_HISTORY',
        key: historyTypeStr,
        value: historyName,
      });
      
      // 更新记录
      existingRecord.dictId = dictionaryItem.id;
      existingRecord.content = updateDto.name || updateDto.content || existingRecord.content;
    } 
    // 处理新格式数据
    else if (updateDto.dictId !== undefined) {
      // 验证字典ID是否存在
      const dictionary = await this.dictionaryService.findById(updateDto.dictId);
      if (!dictionary) {
        throw new NotFoundException(`字典ID ${updateDto.dictId} 不存在`);
      }
      
      // 更新记录
      existingRecord.dictId = updateDto.dictId;
      existingRecord.content = updateDto.content || existingRecord.content;
    }
    
    // 更新其他字段
    if (updateDto.customerId !== undefined) {
      existingRecord.customerId = updateDto.customerId;
    }
    
    // 保存更新后的记录
    return this.medicalHistoryRepository.save(existingRecord);
  }

  // 删除既往病史记录
  async remove(id: number): Promise<void> {
    const result = await this.medicalHistoryRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`既往病史记录 ${id} 不存在`);
    }
  }

  // 获取客户的所有既往病史记录
  async findByCustomerId(
    customerId: number,
  ): Promise<CustomerMedicalHistory[]> {
    return this.medicalHistoryRepository.find({
      where: { customerId },
      relations: ['dictionary'],
      order: { createTime: 'DESC' },
    });
  }

  // 根据ID查找既往病史记录
  async findById(id: number): Promise<CustomerMedicalHistory> {
    const record = await this.medicalHistoryRepository.findOne({
      where: { historyId: id },
      relations: ['dictionary'],
    });

    if (!record) {
      throw new NotFoundException(`既往病史记录 ${id} 不存在`);
    }

    return record;
  }
} 