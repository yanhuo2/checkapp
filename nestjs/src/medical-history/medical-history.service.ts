import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerMedicalHistory } from './entities/medical-history.entity';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';
import { DictionaryService } from '../dictionary/dictionary.service';

@Injectable()
export class MedicalHistoryService {
  private readonly logger = new Logger(MedicalHistoryService.name);
  private readonly VALID_HISTORY_TYPES = [
    'SURGERY',
    'ALLERGY',
    'CHRONIC',
    'GENETIC',
  ];

  constructor(
    @InjectRepository(CustomerMedicalHistory)
    private readonly medicalHistoryRepository: Repository<CustomerMedicalHistory>,
    private readonly dictionaryService: DictionaryService,
  ) {}

  // 将数字类型映射到标准字符串编码，如果不是有效类型则抛出异常
  private mapHistoryTypeToCode(historyType: number | string): string {
    if (
      typeof historyType === 'string' &&
      this.VALID_HISTORY_TYPES.includes(historyType)
    ) {
      return historyType;
    }

    const type = Number(historyType);
    switch (type) {
      case 1:
        return 'SURGERY';
      case 2:
        return 'ALLERGY';
      case 3:
        return 'CHRONIC';
      case 4:
        return 'GENETIC';
      default:
        throw new BadRequestException(
          `无效的病史类型: ${historyType}，请使用有效的类型: ${this.VALID_HISTORY_TYPES.join(', ')} 或数字 1-4`,
        );
    }
  }

  // 创建既往病史记录
  async create(createDto: any): Promise<CustomerMedicalHistory> {
    // 处理从前端传入的数据
    // 如果收到的是旧格式数据（包含historyType和name字段）
    if (createDto.historyType !== undefined && createDto.dictId === undefined) {
      try {
        // 将historyType映射到标准字符串编码，如果不是有效类型则会抛出异常
        const standardCode = this.mapHistoryTypeToCode(createDto.historyType);
        
        // 查找标准字典记录
        const dictionaryItem = await this.dictionaryService.findByCodeAndCategory(
          standardCode,
          'MEDICAL_HISTORY'
        );
        
        if (!dictionaryItem) {
          throw new NotFoundException(`未找到字典记录: 类别=MEDICAL_HISTORY, 编码=${standardCode}`);
        }
        
        // 创建兼容新格式的DTO
        const newRecord = this.medicalHistoryRepository.create({
          customerId: createDto.customerId,
          dictId: dictionaryItem.id,
          content: createDto.name || '未指定病史名称',
          operator: createDto.operator || '系统',
        });

        return this.medicalHistoryRepository.save(newRecord);
      } catch (error) {
        this.logger.error(`创建医疗历史记录失败: ${error.message}`, error.stack);
        throw error;
      }
    }
    
    // 如果是新格式数据，直接处理
    // 验证字典ID是否存在
    const dictionary = await this.dictionaryService.findById(createDto.dictId);
    if (!dictionary) {
      throw new NotFoundException(`字典ID ${createDto.dictId} 不存在`);
    }

    // 确保字典项是医疗历史类别
    if (dictionary.category !== 'MEDICAL_HISTORY') {
      throw new BadRequestException(`字典项 ${createDto.dictId} 不属于MEDICAL_HISTORY类别`);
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
      try {
        // 将historyType映射到标准字符串编码，如果不是有效类型则会抛出异常
        const standardCode = this.mapHistoryTypeToCode(updateDto.historyType);
        
        // 查找标准字典记录
        const dictionaryItem = await this.dictionaryService.findByCodeAndCategory(
          standardCode,
          'MEDICAL_HISTORY'
        );
        
        if (!dictionaryItem) {
          throw new NotFoundException(`未找到字典记录: 类别=MEDICAL_HISTORY, 编码=${standardCode}`);
        }
        
        // 更新记录
        existingRecord.dictId = dictionaryItem.id;
        existingRecord.content = updateDto.name || updateDto.content || existingRecord.content;
      } catch (error) {
        this.logger.error(`更新医疗历史记录失败: ${error.message}`, error.stack);
        throw error;
      }
    } 
    // 处理新格式数据
    else if (updateDto.dictId !== undefined) {
      // 验证字典ID是否存在
      const dictionary = await this.dictionaryService.findById(
        updateDto.dictId,
      );
      if (!dictionary) {
        throw new NotFoundException(`字典ID ${updateDto.dictId} 不存在`);
      }
      
      // 确保字典项是医疗历史类别
      if (dictionary.category !== 'MEDICAL_HISTORY') {
        throw new BadRequestException(`字典项 ${updateDto.dictId} 不属于MEDICAL_HISTORY类别`);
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
    try {
      return this.medicalHistoryRepository.find({
        where: { customerId },
        relations: ['dictionary'],
        order: { createTime: 'DESC' },
      });
    } catch (error) {
      this.logger.error(`获取客户病史记录失败: ${error.message}`, error.stack);
      return []; // 返回空数组而不是抛出异常
    }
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