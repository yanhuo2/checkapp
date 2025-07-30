import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RelationshipType } from './entities/relationship-type.entity';

/**
 * 关系类型服务
 * 负责处理关系类型的业务逻辑
 */
@Injectable()
export class RelationshipTypeService {
  private readonly logger = new Logger(RelationshipTypeService.name);

  constructor(
    @InjectRepository(RelationshipType)
    private relationshipTypeRepository: Repository<RelationshipType>,
  ) {}

  /**
   * 获取所有启用的关系类型
   */
  async findAllActive(): Promise<RelationshipType[]> {
    try {
      return await this.relationshipTypeRepository.find({
        where: { isActive: 1 },
        order: { sortOrder: 'ASC' },
        relations: ['reverseType'],
      });
    } catch (error) {
      this.logger.error('获取关系类型失败', error);
      throw error;
    }
  }

  /**
   * 根据ID获取关系类型
   */
  async findById(id: number): Promise<RelationshipType> {
    try {
      return await this.relationshipTypeRepository.findOne({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`获取关系类型失败，ID: ${id}`, error);
      throw error;
    }
  }

  /**
   * 根据编码获取关系类型
   */
  async findByCode(code: string): Promise<RelationshipType> {
    try {
      return await this.relationshipTypeRepository.findOne({
        where: { code, isActive: 1 },
        relations: ['reverseType'],
      });
    } catch (error) {
      this.logger.error(`获取关系类型失败，编码: ${code}`, error);
      throw error;
    }
  }

  /**
   * 根据性别确定实际的反向关系类型
   * 主要用于父母子女关系的性别识别
   */
  determineActualReverseType(relationshipTypeId: number, gender: string): number {
    // 父亲关系
    if (relationshipTypeId === 1) {
      return gender === 'FEMALE' ? 4 : 3; // 女儿 : 儿子
    }
    // 母亲关系
    if (relationshipTypeId === 2) {
      return gender === 'FEMALE' ? 4 : 3; // 女儿 : 儿子
    }
    // 儿子关系
    if (relationshipTypeId === 3) {
      return gender === 'FEMALE' ? 2 : 1; // 母亲 : 父亲
    }
    // 女儿关系
    if (relationshipTypeId === 4) {
      return gender === 'FEMALE' ? 2 : 1; // 母亲 : 父亲
    }
    // 其他关系保持不变
    return null;
  }

  /**
   * 初始化关系类型数据
   * 用于系统首次启动时初始化基础数据
   */
  async initializeRelationshipTypes(): Promise<void> {
    try {
      const count = await this.relationshipTypeRepository.count();
      if (count > 0) {
        this.logger.log('关系类型数据已存在，跳过初始化');
        return;
      }

      const relationshipTypes = [
        {
          id: 1,
          code: 'father',
          name: '父亲',
          reverseTypeId: 3,
          isSymmetric: 0,
          sortOrder: 10,
          isActive: 1,
        },
        {
          id: 2,
          code: 'mother',
          name: '母亲',
          reverseTypeId: 4,
          isSymmetric: 0,
          sortOrder: 20,
          isActive: 1,
        },
        {
          id: 3,
          code: 'son',
          name: '儿子',
          reverseTypeId: 1,
          isSymmetric: 0,
          sortOrder: 30,
          isActive: 1,
        },
        {
          id: 4,
          code: 'daughter',
          name: '女儿',
          reverseTypeId: 2,
          isSymmetric: 0,
          sortOrder: 40,
          isActive: 1,
        },
        {
          id: 5,
          code: 'spouse',
          name: '配偶',
          reverseTypeId: 5,
          isSymmetric: 1,
          sortOrder: 50,
          isActive: 1,
        },
        {
          id: 6,
          code: 'other',
          name: '其他',
          reverseTypeId: 6,
          isSymmetric: 1,
          sortOrder: 60,
          isActive: 1,
        },
      ];

      await this.relationshipTypeRepository.save(relationshipTypes);
      this.logger.log('关系类型数据初始化完成');
    } catch (error) {
      this.logger.error('初始化关系类型数据失败', error);
      throw error;
    }
  }
} 