import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dictionary } from './entities/dictionary.entity';

@Injectable()
export class DictionaryService {
  constructor(
    @InjectRepository(Dictionary)
    private readonly dictionaryRepository: Repository<Dictionary>,
  ) {}

  // 获取所有字典数据
  async findAll(): Promise<Dictionary[]> {
    return this.dictionaryRepository.find({
      where: { isActive: true },
      order: { category: 'ASC', sortOrder: 'ASC' },
    });
  }

  // 根据类别获取字典数据
  async findByCategory(category: string): Promise<Dictionary[]> {
    return this.dictionaryRepository.find({
      where: { category, isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  // 根据ID获取字典项
  async findById(id: number): Promise<Dictionary> {
    return this.dictionaryRepository.findOne({
      where: { id, isActive: true },
    });
  }

  // 根据编码和类别查找字典项
  async findByCodeAndCategory(code: string, category: string): Promise<Dictionary> {
    return this.dictionaryRepository.findOne({
      where: {
        code,
        category,
        isActive: true,
      },
    });
  }

  // 创建字典项
  async create(dictionary: Partial<Dictionary>): Promise<Dictionary> {
    const newDictionary = this.dictionaryRepository.create(dictionary);
    return this.dictionaryRepository.save(newDictionary);
  }

  // 查找或创建字典项
  async findOrCreate(params: { 
    type?: string; 
    key?: string; 
    value?: string;
    category?: string;
    code?: string;
    name?: string;
    description?: string;
  }): Promise<Dictionary> {
    // 处理参数，支持新旧两种格式
    const category = params.category || (params.type ? params.type.toUpperCase() : null);
    const code = params.code || params.key;
    const name = params.name || params.value;
    const description = params.description || `自动创建的${params.type || params.category}字典项`;

    if (!category || !code) {
      throw new Error('缺少必要参数：category/type 和 code/key 是必需的');
    }

    // 尝试查找匹配的字典项
    const existingItem = await this.dictionaryRepository.findOne({
      where: {
        category: category,
        code: code,
        isActive: true,
      },
    });

    // 如果找到了，直接返回
    if (existingItem) {
      return existingItem;
    }

    // 否则创建一个新的字典项
    const newItem = this.dictionaryRepository.create({
      category: category,
      code: code,
      name: name || '未命名',
      description: description,
      sortOrder: 0,
      isActive: true,
    });

    return this.dictionaryRepository.save(newItem);
  }
} 