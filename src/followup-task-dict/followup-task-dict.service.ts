import { Injectable, NotFoundException, ConflictException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { CreateFollowupTaskDictDto } from "./dto/create-followup-task-dict.dto";
import { UpdateFollowupTaskDictDto } from "./dto/update-followup-task-dict.dto";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";

@Injectable()
export class FollowupTaskDictService {
  constructor(
    @InjectRepository(FollowupTaskDict)
    private followupTaskDictRepository: Repository<FollowupTaskDict>
  ) {}

  async create(
    createFollowupTaskDictDto: CreateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    // 自动生成任务编码
    const generatedCode = await this.generateTaskCode(
      createFollowupTaskDictDto.category,
      createFollowupTaskDictDto.name
    );
    
    // 验证图标格式
    if (createFollowupTaskDictDto.icon) {
      this.validateIconFormat(createFollowupTaskDictDto.icon);
    }
    
    // 验证颜色格式
    if (createFollowupTaskDictDto.color) {
      this.validateColorFormat(createFollowupTaskDictDto.color);
    }

    const taskDict = this.followupTaskDictRepository.create({
      ...createFollowupTaskDictDto,
      code: generatedCode, // 使用自动生成的编码
      is_auto: false, // 用户创建的非系统自动生成
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.followupTaskDictRepository.save(taskDict);
  }

  async findAll(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: {
        sort_order: "ASC",
        id: "ASC",
      },
      where: {
        is_active: 1,
      },
    });
  }

  async findAllCategories(): Promise<any[]> {
    const categories = await this.followupTaskDictRepository
      .createQueryBuilder("dict")
      .select("dict.category", "category")
      .addSelect("COUNT(dict.id)", "count")
      .addSelect("MIN(dict.sort_order)", "min_sort_order")
      .where("dict.is_active = :isActive", { isActive: 1 })
      .groupBy("dict.category")
      .orderBy("min_sort_order", "ASC")
      .getRawMany();

    return categories;
  }

  async findByCategory(category: string): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      where: { category, is_active: 1 },
      order: { sort_order: "ASC" },
    });
  }

  async findOne(id: number): Promise<FollowupTaskDict> {
    const taskDict = await this.followupTaskDictRepository.findOne({
      where: { id },
    });

    if (!taskDict) {
      throw new NotFoundException(`随访任务字典ID ${id} 不存在`);
    }

    return taskDict;
  }

  async update(
    id: number,
    updateFollowupTaskDictDto: UpdateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    const taskDict = await this.findOne(id);

    Object.assign(taskDict, {
      ...updateFollowupTaskDictDto,
      update_time: new Date(),
    });

    return this.followupTaskDictRepository.save(taskDict);
  }

  async remove(id: number): Promise<void> {
    const result = await this.followupTaskDictRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务字典ID ${id} 不存在`);
    }
  }

  /**
   * 获取所有任务类型（包括禁用的）
   */
  async findAllIncludingDisabled(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: {
        sort_order: "ASC",
        id: "ASC",
      },
    });
  }

  /**
   * 批量更新任务类型
   */
  async batchUpdate(
    ids: number[],
    updates: Partial<UpdateFollowupTaskDictDto>
  ): Promise<void> {
    if (ids.length === 0) {
      throw new BadRequestException("请选择要更新的记录");
    }

    // 验证更新数据
    if (updates.code) {
      for (const id of ids) {
        await this.validateCodeUniqueness(updates.code, id);
      }
    }

    if (updates.icon) {
      this.validateIconFormat(updates.icon);
    }

    if (updates.color) {
      this.validateColorFormat(updates.color);
    }

    await this.followupTaskDictRepository.update(
      { id: In(ids) },
      {
        ...updates,
        update_time: new Date(),
      }
    );
  }

  /**
   * 验证任务编码是否唯一
   */
  async validateCode(
    code: string,
    excludeId?: number
  ): Promise<{ isValid: boolean; message: string }> {
    try {
      await this.validateCodeUniqueness(code, excludeId);
      return { isValid: true, message: "编码可用" };
    } catch (error) {
      return { isValid: false, message: error.message };
    }
  }

  /**
   * 获取可用的Font Awesome图标列表
   */
  async getAvailableIcons(): Promise<{ category: string; icons: string[] }[]> {
    // 这里返回常用的Font Awesome图标分类
    return [
      {
        category: "基础图标",
        icons: [
          "fas fa-user",
          "fas fa-users",
          "fas fa-home",
          "fas fa-envelope",
          "fas fa-phone",
          "fas fa-calendar",
          "fas fa-clock",
          "fas fa-check",
          "fas fa-times",
          "fas fa-plus",
          "fas fa-minus",
          "fas fa-edit",
          "fas fa-trash",
          "fas fa-save",
          "fas fa-search",
        ],
      },
      {
        category: "医疗相关",
        icons: [
          "fas fa-heart",
          "fas fa-heartbeat",
          "fas fa-stethoscope",
          "fas fa-user-md",
          "fas fa-ambulance",
          "fas fa-hospital",
          "fas fa-pills",
          "fas fa-thermometer-half",
          "fas fa-band-aid",
          "fas fa-syringe",
          "fas fa-x-ray",
          "fas fa-microscope",
        ],
      },
      {
        category: "任务状态",
        icons: [
          "fas fa-exclamation-triangle",
          "fas fa-info-circle",
          "fas fa-question-circle",
          "fas fa-check-circle",
          "fas fa-times-circle",
          "fas fa-pause-circle",
          "fas fa-play-circle",
          "fas fa-stop-circle",
          "fas fa-ban",
          "fas fa-lock",
          "fas fa-unlock",
        ],
      },
      {
        category: "通知提醒",
        icons: [
          "fas fa-bell",
          "fas fa-bell-slash",
          "fas fa-exclamation",
          "fas fa-bullhorn",
          "fas fa-megaphone",
          "fas fa-flag",
          "fas fa-flag-checkered",
          "fas fa-star",
          "fas fa-star-half-alt",
        ],
      },
    ];
  }

  /**
   * 验证编码唯一性（内部方法）
   */
  private async validateCodeUniqueness(code: string, excludeId?: number): Promise<void> {
    const query = this.followupTaskDictRepository
      .createQueryBuilder("dict")
      .where("dict.code = :code", { code });

    if (excludeId) {
      query.andWhere("dict.id != :excludeId", { excludeId });
    }

    const existing = await query.getOne();

    if (existing) {
      throw new ConflictException(`任务编码 "${code}" 已存在`);
    }
  }

  /**
   * 验证图标格式
   */
  private validateIconFormat(icon: string): void {
    // Font Awesome 图标格式验证：fas fa-icon-name 或 fab fa-icon-name 等
    const iconPattern = /^(fas|far|fab|fal|fad|fat)\s+fa-[a-z0-9-]+$/i;
    
    if (!iconPattern.test(icon)) {
      throw new BadRequestException(
        "图标格式不正确，请使用Font Awesome格式，如：fas fa-heart"
      );
    }
  }

  /**
   * 验证颜色格式
   */
  private validateColorFormat(color: string): void {
    // 十六进制颜色格式验证
    const colorPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    
    if (!colorPattern.test(color)) {
      throw new BadRequestException(
        "颜色格式不正确，请使用十六进制格式，如：#ff0000"
      );
    }
  }

  /**
   * 自动生成任务编码
   */
  private async generateTaskCode(category: string, name: string): Promise<string> {
    // 将中文转换为拼音或英文缩写
    const categoryCode = this.translateToCode(category);
    const nameCode = this.translateToCode(name);
    
    // 生成基础编码
    let baseCode = `${categoryCode}_${nameCode}`;
    
    // 检查编码是否已存在，如果存在则添加数字后缀
    let finalCode = baseCode;
    let counter = 1;
    
    while (await this.isCodeExists(finalCode)) {
      finalCode = `${baseCode}_${counter}`;
      counter++;
    }
    
    return finalCode;
  }

  /**
   * 将中文转换为编码
   */
  private translateToCode(text: string): string {
    // 简单的映射表，将常见的中文词汇转换为英文缩写
    const translationMap: { [key: string]: string } = {
      '检前': 'before_check',
      '检后': 'after_check',
      '随访': 'followup',
      '提醒': 'reminder',
      '任务': 'task',
      'VIP': 'vip',
      '普通': 'normal',
      '重要': 'important',
      '紧急': 'urgent',
      '健康': 'health',
      '管理': 'management',
      '系统': 'system',
      '客户': 'customer',
      '服务': 'service',
      '咨询': 'consultation',
      '预约': 'appointment',
      '回访': 'callback',
      '通知': 'notification',
      '报告': 'report',
      '分析': 'analysis',
    };

    let result = text;
    
    // 替换已知的中文词汇
    for (const [chinese, english] of Object.entries(translationMap)) {
      result = result.replace(new RegExp(chinese, 'g'), english);
    }
    
    // 移除剩余的中文字符和特殊字符，只保留字母数字和下划线
    result = result.replace(/[^\w]/g, '');
    
    // 如果结果为空或太短，使用默认值
    if (!result || result.length < 2) {
      result = 'task';
    }
    
    return result.toLowerCase();
  }

  /**
   * 检查编码是否已存在
   */
  private async isCodeExists(code: string): Promise<boolean> {
    const existing = await this.followupTaskDictRepository.findOne({
      where: { code }
    });
    return !!existing;
  }

  /**
   * 软删除任务字典（设置 is_active = 0）
   */
  async softDelete(id: number): Promise<void> {
    const taskDict = await this.findOne(id);
    if (!taskDict) {
      throw new NotFoundException('任务字典不存在');
    }

    await this.followupTaskDictRepository.update(id, {
      is_active: 0,
      update_time: new Date()
    });
  }

  /**
   * 恢复已删除的任务字典
   */
  async restore(id: number): Promise<FollowupTaskDict> {
    const taskDict = await this.followupTaskDictRepository.findOne({
      where: { id }
    });
    
    if (!taskDict) {
      throw new NotFoundException('任务字典不存在');
    }

    await this.followupTaskDictRepository.update(id, {
      is_active: 1,
      update_time: new Date()
    });

    return this.findOne(id);
  }

  /**
   * 获取所有任务字典（包括已删除的）
   */
  async findAllWithDeleted(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: { sort_order: 'ASC', create_time: 'DESC' }
    });
  }

}
