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
    const dictionaryId = createDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    const lifestyle = this.lifestyleRepository.create(createDto);
    return this.lifestyleRepository.save(lifestyle);
  }

  // 更新生活质量记录
  async update(updateDto: UpdateLifestyleDto): Promise<CustomerLifestyleDetail> {
    const { detailId, ...updateData } = updateDto;

    // 验证记录是否存在
    const lifestyle = await this.lifestyleRepository.findOne({
      where: { detailId },
    });

    if (!lifestyle) {
      throw new NotFoundException(`生活质量记录 #${detailId} 不存在`);
    }

    // 验证字典ID是否存在
    const dictionaryId = updateDto.dictId;
    if (dictionaryId) {
      await this.dictionaryService.findById(dictionaryId);
    }

    // 更新记录
    Object.assign(lifestyle, updateData);
    return this.lifestyleRepository.save(lifestyle);
  }

  // 删除生活质量记录
  async delete(id: string): Promise<void> {
    const result = await this.lifestyleRepository.delete({ detailId: +id });
    
    if (result.affected === 0) {
      throw new NotFoundException(`生活质量记录 #${id} 不存在`);
    }
  }

  // 获取客户的所有生活质量记录（包含操作人信息）
  async findAllByCustomerId(customerId: string): Promise<any[]> {
    const query = `
      SELECT l.*, d.name as dict_name, u.name as operator_name
      FROM Customer_Lifestyle_Detail l
      LEFT JOIN Dictionary d ON l.dictId = d.ID
      LEFT JOIN User u ON l.operator_id = u.ID
      WHERE l.customerId = ?
      ORDER BY l.createTime DESC
    `;
    
    return this.lifestyleRepository.query(query, [customerId]);
  }

  // 获取客户的生活质量记录
  async findByCustomerId(customerId: string): Promise<CustomerLifestyleDetail[]> {
    return this.lifestyleRepository.find({
      where: { customerId: +customerId },
      order: { createTime: 'DESC' }
    });
  }
} 