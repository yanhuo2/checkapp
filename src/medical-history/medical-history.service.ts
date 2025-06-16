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
  async update(updateDto: UpdateMedicalHistoryDto): Promise<CustomerMedicalHistory> {
    const existingRecord = await this.medicalHistoryRepository.findOne({
      where: { historyId: updateDto.historyId },
    });

    if (!existingRecord) {
      throw new NotFoundException(`既往病史记录 ${updateDto.historyId} 不存在`);
    }

    // 如果更新了字典ID，验证其是否存在
    if (updateDto.dictId) {
      const dictionary = await this.dictionaryService.findById(updateDto.dictId);
      if (!dictionary) {
        throw new NotFoundException(`字典ID ${updateDto.dictId} 不存在`);
      }
    }

    // 合并现有记录和更新数据
    const updatedRecord = {
      ...existingRecord,
      ...updateDto,
      operator: updateDto.operator || existingRecord.operator,
    };

    return this.medicalHistoryRepository.save(updatedRecord);
  }

  // 删除既往病史记录
  async remove(id: number): Promise<void> {
    const result = await this.medicalHistoryRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`既往病史记录 ${id} 不存在`);
    }
  }

  // 获取客户的所有既往病史记录
  async findByCustomerId(customerId: number): Promise<CustomerMedicalHistory[]> {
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