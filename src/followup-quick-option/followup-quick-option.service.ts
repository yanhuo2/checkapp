import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FollowupQuickOptionCategory } from './entities/followup-quick-option-category.entity';
import { FollowupQuickOption } from './entities/followup-quick-option.entity';
import { FollowupPaymentOption } from './entities/followup-payment-option.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateOptionDto } from './dto/create-option.dto';
import { UpdateOptionDto } from './dto/update-option.dto';
import { CreatePaymentOptionDto } from './dto/create-payment-option.dto';
import { UpdatePaymentOptionDto } from './dto/update-payment-option.dto';

/**
 * 随访快捷选项服务
 */
@Injectable()
export class FollowupQuickOptionService {
  constructor(
    @InjectRepository(FollowupQuickOptionCategory)
    private readonly categoryRepository: Repository<FollowupQuickOptionCategory>,
    @InjectRepository(FollowupQuickOption)
    private readonly optionRepository: Repository<FollowupQuickOption>,
    @InjectRepository(FollowupPaymentOption)
    private readonly paymentOptionRepository: Repository<FollowupPaymentOption>,
  ) { }

  // ==================== 分类管理 ====================

  /**
   * 获取所有分类（包含选项）
   */
  async findAllCategories(): Promise<FollowupQuickOptionCategory[]> {
    return this.categoryRepository.find({
      relations: ['options'],
      order: {
        sortOrder: 'ASC',
        options: {
          sortOrder: 'ASC',
        },
      },
    });
  }

  /**
   * 获取启用的分类（包含启用的选项）
   */
  async findActiveCategories(): Promise<FollowupQuickOptionCategory[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      relations: ['options'],
      order: {
        sortOrder: 'ASC',
        options: {
          sortOrder: 'ASC',
        },
      },
    });
  }

  /**
   * 根据ID获取分类
   */
  async findCategoryById(id: number): Promise<FollowupQuickOptionCategory> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['options'],
    });
    if (!category) {
      throw new NotFoundException(`分类ID ${id} 不存在`);
    }
    return category;
  }

  /**
   * 创建分类
   */
  async createCategory(createCategoryDto: CreateCategoryDto): Promise<FollowupQuickOptionCategory> {
    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  /**
   * 更新分类
   */
  async updateCategory(id: number, updateCategoryDto: UpdateCategoryDto): Promise<FollowupQuickOptionCategory> {
    const category = await this.findCategoryById(id);
    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  /**
   * 删除分类
   */
  async deleteCategory(id: number): Promise<void> {
    const category = await this.findCategoryById(id);
    await this.categoryRepository.remove(category);
  }

  // ==================== 选项管理 ====================

  /**
   * 获取所有选项
   */
  async findAllOptions(): Promise<FollowupQuickOption[]> {
    return this.optionRepository.find({
      relations: ['category'],
      order: {
        categoryId: 'ASC',
        sortOrder: 'ASC',
      },
    });
  }

  /**
   * 根据分类ID获取选项
   */
  async findOptionsByCategoryId(categoryId: number): Promise<FollowupQuickOption[]> {
    return this.optionRepository.find({
      where: { categoryId },
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * 根据ID获取选项
   */
  async findOptionById(id: number): Promise<FollowupQuickOption> {
    const option = await this.optionRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!option) {
      throw new NotFoundException(`选项ID ${id} 不存在`);
    }
    return option;
  }

  /**
   * 创建选项
   */
  async createOption(createOptionDto: CreateOptionDto): Promise<FollowupQuickOption> {
    // 验证分类是否存在
    await this.findCategoryById(createOptionDto.categoryId);
    const option = this.optionRepository.create(createOptionDto);
    return this.optionRepository.save(option);
  }

  /**
   * 更新选项
   */
  async updateOption(id: number, updateOptionDto: UpdateOptionDto): Promise<FollowupQuickOption> {
    const option = await this.findOptionById(id);

    // 如果更新了分类ID，验证新分类是否存在
    if (updateOptionDto.categoryId && updateOptionDto.categoryId !== option.categoryId) {
      await this.findCategoryById(updateOptionDto.categoryId);
    }

    Object.assign(option, updateOptionDto);
    return this.optionRepository.save(option);
  }

  /**
   * 删除选项
   */
  async deleteOption(id: number): Promise<void> {
    const option = await this.findOptionById(id);
    await this.optionRepository.remove(option);
  }

  // ==================== 支付方式管理 ====================

  /**
   * 获取所有支付方式
   */
  async findAllPaymentOptions(): Promise<FollowupPaymentOption[]> {
    return this.paymentOptionRepository.find({
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * 获取启用的支付方式
   */
  async findActivePaymentOptions(): Promise<FollowupPaymentOption[]> {
    return this.paymentOptionRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * 根据ID获取支付方式
   */
  async findPaymentOptionById(id: number): Promise<FollowupPaymentOption> {
    const paymentOption = await this.paymentOptionRepository.findOne({
      where: { id },
    });
    if (!paymentOption) {
      throw new NotFoundException(`支付方式ID ${id} 不存在`);
    }
    return paymentOption;
  }

  /**
   * 创建支付方式
   */
  async createPaymentOption(createPaymentOptionDto: CreatePaymentOptionDto): Promise<FollowupPaymentOption> {
    const paymentOption = this.paymentOptionRepository.create(createPaymentOptionDto);
    return this.paymentOptionRepository.save(paymentOption);
  }

  /**
   * 更新支付方式
   */
  async updatePaymentOption(id: number, updatePaymentOptionDto: UpdatePaymentOptionDto): Promise<FollowupPaymentOption> {
    const paymentOption = await this.findPaymentOptionById(id);
    Object.assign(paymentOption, updatePaymentOptionDto);
    return this.paymentOptionRepository.save(paymentOption);
  }

  /**
   * 删除支付方式
   */
  async deletePaymentOption(id: number): Promise<void> {
    const paymentOption = await this.findPaymentOptionById(id);
    await this.paymentOptionRepository.remove(paymentOption);
  }

  // ==================== 前端使用的数据格式 ====================

  /**
   * 获取前端使用的快捷选项数据（兼容原JSON格式）
   */
  async getQuickOptionsForFrontend(): Promise<any> {
    const categories = await this.findActiveCategories();
    const paymentOptions = await this.findActivePaymentOptions();

    return {
      categories: categories.map(category => ({
        id: category.categoryId,
        name: category.name,
        color: category.color,
        hasPaymentOptions: category.hasPaymentOptions,
        options: category.options
          .filter(opt => opt.isActive)
          .map(opt => opt.content),
        ...(category.hasPaymentOptions && {
          paymentOptions: paymentOptions.map(po => po.name),
        }),
      })),
    };
  }
}

