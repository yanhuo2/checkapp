import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerLifestyleDetail } from './entities/lifestyle.entity';
import { CreateLifestyleDto } from './dto/create-lifestyle.dto';
import { UpdateLifestyleDto } from './dto/update-lifestyle.dto';
import { DictionaryService } from '../dictionary/dictionary.service';

@Injectable()
export class LifestyleService {
  private readonly logger = new Logger(LifestyleService.name);

  constructor(
    @InjectRepository(CustomerLifestyleDetail)
    private readonly lifestyleRepository: Repository<CustomerLifestyleDetail>,
    private readonly dictionaryService: DictionaryService,
  ) {}

  // 创建生活质量记录
  async create(createDto: CreateLifestyleDto): Promise<CustomerLifestyleDetail> {
    // 验证字典ID是否存在
    const dictionary = await this.dictionaryService.findById(createDto.dictId);
    if (!dictionary) {
      throw new NotFoundException(`字典ID ${createDto.dictId} 不存在`);
    }

    const newRecord = this.lifestyleRepository.create({
      ...createDto,
      operator: createDto.operator || '系统',
    });

    return this.lifestyleRepository.save(newRecord);
  }

  // 更新生活质量记录
  async update(updateDto: UpdateLifestyleDto): Promise<CustomerLifestyleDetail> {
    const existingRecord = await this.lifestyleRepository.findOne({
      where: { detailId: updateDto.detailId },
    });

    if (!existingRecord) {
      throw new NotFoundException(`生活质量记录 ${updateDto.detailId} 不存在`);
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

    return this.lifestyleRepository.save(updatedRecord);
  }

  // 删除生活质量记录
  async remove(id: number): Promise<void> {
    const result = await this.lifestyleRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`生活质量记录 ${id} 不存在`);
    }
  }

  // 获取客户的所有生活质量记录，可选按类型过滤
  async findByCustomerId(customerId: number, type?: string): Promise<CustomerLifestyleDetail[]> {
    // 基本查询
    const query = this.lifestyleRepository
      .createQueryBuilder('lifestyle')
      .leftJoinAndSelect('lifestyle.dictionary', 'dictionary')
      .where('lifestyle.customerId = :customerId', { customerId })
      .orderBy('lifestyle.createTime', 'DESC');
    
    // 如果提供了类型，添加类型过滤
    if (type) {
      query.andWhere('dictionary.code = :type', { type });
    }
    
    return query.getMany();
  }

  // 根据ID查找生活质量记录
  async findById(id: number): Promise<CustomerLifestyleDetail> {
    const record = await this.lifestyleRepository.findOne({
      where: { detailId: id },
      relations: ['dictionary'],
    });

    if (!record) {
      throw new NotFoundException(`生活质量记录 ${id} 不存在`);
    }

    return record;
  }
} 