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
    const dictionary = await this.dictionaryService.findById(createDto.dictId);
    if (!dictionary) {
      throw new NotFoundException(`字典ID ${createDto.dictId} 不存在`);
    }

    const newRecord = this.medicationRepository.create({
      customerId: createDto.customerId,
      dictId: createDto.dictId,
      content: createDto.content,
      operator: createDto.operator || '系统',
    });

    return this.medicationRepository.save(newRecord);
  }

  // 更新用药信息记录
  async update(updateDto: UpdateMedicationDto): Promise<CustomerMedication> {
    const existingRecord = await this.medicationRepository.findOne({
      where: { medicationId: updateDto.medicationId },
    });

    if (!existingRecord) {
      throw new NotFoundException(`用药信息记录 ${updateDto.medicationId} 不存在`);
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

    return this.medicationRepository.save(updatedRecord);
  }

  // 删除用药信息记录
  async remove(id: number): Promise<void> {
    const result = await this.medicationRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`用药信息记录 ${id} 不存在`);
    }
  }

  // 获取客户的所有用药信息记录
  async findByCustomerId(customerId: number): Promise<CustomerMedication[]> {
    try {
      return this.medicationRepository.find({
        where: { customerId },
        relations: ['dictionary'],
        order: { createTime: 'DESC' },
      });
    } catch (error) {
      this.logger.error(`获取客户用药记录失败: ${error.message}`, error.stack);
      return []; // 返回空数组而不是抛出异常
    }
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