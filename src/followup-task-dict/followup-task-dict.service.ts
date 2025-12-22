import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In, Like } from "typeorm";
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

    // 验证 merge_priority 唯一性（仅当提供且大于0时校验）
    if (
      typeof createFollowupTaskDictDto.merge_priority !== "undefined" &&
      createFollowupTaskDictDto.merge_priority !== null &&
      createFollowupTaskDictDto.merge_priority > 0
    ) {
      await this.validateMergePriorityUniqueness(
        createFollowupTaskDictDto.merge_priority
      );
    }

    const taskDict = this.followupTaskDictRepository.create({
      ...createFollowupTaskDictDto,
      code: generatedCode, // 使用自动生成的编码
      create_time: new Date(),
      update_time: new Date(),
    });
    const savedTaskDict = await this.followupTaskDictRepository.save(taskDict);
    return Array.isArray(savedTaskDict) ? savedTaskDict[0] : savedTaskDict;
  }

  async findAll(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: {
        sort_order: "ASC",
        id: "ASC",
      },
      where: {
        is_active: true,
      },
    });
  }

  async findAllActive(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      select: ["id", "name", "category", "code"],
      where: {
        is_active: true,
      },
      order: {
        sort_order: "ASC",
        name: "ASC",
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
      where: { category, is_active: true },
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

  async findByName(name: string): Promise<FollowupTaskDict> {
    const taskDict = await this.followupTaskDictRepository.findOne({
      where: { name: Like(`%${name}%`), is_active: true },
    });

    if (!taskDict) {
      throw new NotFoundException(`随访任务字典名称 ${name} 不存在`);
    }

    return taskDict;
  }

  async update(
    id: number,
    updateFollowupTaskDictDto: UpdateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    const taskDict = await this.findOne(id);

    // 验证更新数据
    if (updateFollowupTaskDictDto.code) {
      await this.validateCodeUniqueness(updateFollowupTaskDictDto.code, id);
    }

    if (updateFollowupTaskDictDto.icon) {
      this.validateIconFormat(updateFollowupTaskDictDto.icon);
    }

    if (updateFollowupTaskDictDto.color) {
      this.validateColorFormat(updateFollowupTaskDictDto.color);
    }

    // 验证 merge_priority 唯一性（仅当提供且大于0时校验）
    if (
      typeof updateFollowupTaskDictDto.merge_priority !== "undefined" &&
      updateFollowupTaskDictDto.merge_priority !== null &&
      updateFollowupTaskDictDto.merge_priority > 0
    ) {
      await this.validateMergePriorityUniqueness(
        updateFollowupTaskDictDto.merge_priority,
        id
      );
    }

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

    // 如果在批量更新中修改 merge_priority，则禁止同时更新多个记录为相同 merge_priority
    if (
      typeof updates.merge_priority !== "undefined" &&
      updates.merge_priority !== null &&
      updates.merge_priority > 0
    ) {
      if (ids.length > 1) {
        throw new BadRequestException(
          "批量更新时不能对多个记录设置相同的合并优先级（merge_priority），请单条修改。"
        );
      }
      await this.validateMergePriorityUniqueness(
        updates.merge_priority,
        ids[0]
      );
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
   * 验证 merge_priority 是否唯一（内部方法）
   */
  private async validateMergePriorityUniqueness(
    mergePriority: number,
    excludeId?: number
  ): Promise<void> {
    const query = this.followupTaskDictRepository
      .createQueryBuilder("dict")
      .where("dict.merge_priority = :mergePriority", { mergePriority });

    if (excludeId) {
      query.andWhere("dict.id != :excludeId", { excludeId });
    }

    const existing = await query.getOne();

    if (existing) {
      throw new ConflictException(
        `合并优先级 "${mergePriority}" 已被任务类型ID ${existing.id} 使用，请使用唯一的合并优先级。`
      );
    }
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
   * 获取可用的Font Awesome图标列表（支持分页）
   */
  async getAvailableIcons(
    page: number = 1,
    pageSize: number = 50,
    searchTerm?: string
  ): Promise<{
    categories: { category: string; icons: string[] }[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalIcons: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      // 完整的Font Awesome 6.7.2图标库
      const allIcons = this.getAllFontAwesomeIcons();

      // 如果有关键词搜索，过滤图标
      let filteredIcons = allIcons;
      if (searchTerm && searchTerm.trim()) {
        const searchLower = searchTerm.toLowerCase();
        filteredIcons = allIcons
          .map((category) => ({
            ...category,
            icons: category.icons.filter((icon) =>
              icon.toLowerCase().includes(searchLower)
            ),
          }))
          .filter((category) => category.icons.length > 0);
      }

      // 计算分页
      const totalIcons = filteredIcons.reduce(
        (sum, category) => sum + category.icons.length,
        0
      );
      const totalPages = Math.ceil(totalIcons / pageSize);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;

      // 获取当前页的图标 - 修复分页逻辑
      let currentIndex = 0;
      const paginatedCategories = [];

      for (const category of filteredIcons) {
        if (currentIndex >= endIndex) break;

        const categoryStart = Math.max(0, startIndex - currentIndex);
        const categoryEnd = Math.min(
          category.icons.length,
          endIndex - currentIndex
        );

        if (
          categoryStart < category.icons.length &&
          categoryEnd > categoryStart
        ) {
          paginatedCategories.push({
            category: category.category,
            icons: category.icons.slice(categoryStart, categoryEnd),
          });
        }

        currentIndex += category.icons.length;
      }

      return {
        categories: paginatedCategories,
        pagination: {
          currentPage: page,
          totalPages,
          totalIcons,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      };
    } catch (error) {
      console.error("[getAvailableIcons] 错误:", error);
      throw error;
    }
  }

  /**
   * 获取完整的Font Awesome 6.7.2图标库
   */
  private getAllFontAwesomeIcons(): { category: string; icons: string[] }[] {
    return [
      {
        category: "基础图标",
        icons: [
          "fas fa-user",
          "fas fa-users",
          "fas fa-user-plus",
          "fas fa-user-minus",
          "fas fa-user-times",
          "fas fa-user-check",
          "fas fa-user-edit",
          "fas fa-user-cog",
          "fas fa-user-shield",
          "fas fa-home",
          "fas fa-building",
          "fas fa-warehouse",
          "fas fa-store",
          "fas fa-envelope",
          "fas fa-envelope-open",
          "fas fa-envelope-square",
          "fas fa-phone",
          "fas fa-phone-alt",
          "fas fa-phone-square",
          "fas fa-phone-volume",
          "fas fa-calendar",
          "fas fa-calendar-alt",
          "fas fa-calendar-check",
          "fas fa-calendar-times",
          "fas fa-clock",
          "fas fa-stopwatch",
          "fas fa-hourglass-start",
          "fas fa-hourglass-half",
          "fas fa-check",
          "fas fa-times",
          "fas fa-plus",
          "fas fa-minus",
          "fas fa-equals",
          "fas fa-edit",
          "fas fa-eraser",
          "fas fa-pencil-alt",
          "fas fa-pen",
          "fas fa-pen-fancy",
          "fas fa-trash",
          "fas fa-trash-alt",
          "fas fa-trash-restore",
          "fas fa-trash-restore-alt",
          "fas fa-save",
          "fas fa-download",
          "fas fa-upload",
          "fas fa-file",
          "fas fa-file-alt",
          "fas fa-search",
          "fas fa-search-plus",
          "fas fa-search-minus",
          "fas fa-filter",
        ],
      },
      {
        category: "医疗健康",
        icons: [
          "fas fa-heart",
          "fas fa-heartbeat",
          "fas fa-heart-broken",
          "fas fa-heart-circle",
          "fas fa-stethoscope",
          "fas fa-user-md",
          "fas fa-user-nurse",
          "fas fa-ambulance",
          "fas fa-hospital",
          "fas fa-hospital-alt",
          "fas fa-clinic-medical",
          "fas fa-hospital-user",
          "fas fa-pills",
          "fas fa-capsules",
          "fas fa-prescription-bottle",
          "fas fa-prescription-bottle-alt",
          "fas fa-thermometer-half",
          "fas fa-thermometer-quarter",
          "fas fa-thermometer-three-quarters",
          "fas fa-band-aid",
          "fas fa-first-aid",
          "fas fa-syringe",
          "fas fa-vial",
          "fas fa-vials",
          "fas fa-x-ray",
          "fas fa-microscope",
          "fas fa-dna",
          "fas fa-virus",
          "fas fa-virus-slash",
          "fas fa-lungs",
          "fas fa-lungs-virus",
          "fas fa-brain",
          "fas fa-eye",
          "fas fa-eye-dropper",
          "fas fa-hand-holding-medical",
          "fas fa-hand-holding-heart",
          "fas fa-hands-wash",
        ],
      },
      {
        category: "任务状态",
        icons: [
          "fas fa-exclamation-triangle",
          "fas fa-exclamation-circle",
          "fas fa-exclamation",
          "fas fa-info-circle",
          "fas fa-info",
          "fas fa-question-circle",
          "fas fa-question",
          "fas fa-check-circle",
          "fas fa-times-circle",
          "fas fa-ban",
          "fas fa-lock",
          "fas fa-unlock",
          "fas fa-pause-circle",
          "fas fa-play-circle",
          "fas fa-stop-circle",
          "fas fa-play",
          "fas fa-pause",
          "fas fa-stop",
          "fas fa-forward",
          "fas fa-backward",
          "fas fa-step-forward",
          "fas fa-step-backward",
          "fas fa-fast-forward",
          "fas fa-fast-backward",
          "fas fa-sync",
          "fas fa-sync-alt",
          "fas fa-redo",
          "fas fa-undo",
          "fas fa-undo-alt",
          "fas fa-refresh",
        ],
      },
      {
        category: "通知提醒",
        icons: [
          "fas fa-bell",
          "fas fa-bell-slash",
          "fas fa-bell-on",
          "fas fa-bell-ring",
          "fas fa-exclamation",
          "fas fa-bullhorn",
          "fas fa-megaphone",
          "fas fa-flag",
          "fas fa-flag-checkered",
          "fas fa-flag-usa",
          "fas fa-star",
          "fas fa-star-half-alt",
          "fas fa-star-of-life",
          "fas fa-star-and-crescent",
          "fas fa-star-of-david",
          "fas fa-bookmark",
          "fas fa-bookmark-alt",
          "fas fa-tag",
          "fas fa-tags",
          "fas fa-paper-plane",
          "fas fa-paper-plane-alt",
          "fas fa-share",
          "fas fa-share-alt",
          "fas fa-share-square",
          "fas fa-reply",
          "fas fa-reply-all",
          "fas fa-forward",
        ],
      },
      {
        category: "商务办公",
        icons: [
          "fas fa-briefcase",
          "fas fa-suitcase",
          "fas fa-suitcase-rolling",
          "fas fa-laptop",
          "fas fa-laptop-code",
          "fas fa-desktop",
          "fas fa-monitor",
          "fas fa-keyboard",
          "fas fa-mouse",
          "fas fa-mouse-pointer",
          "fas fa-print",
          "fas fa-print-slash",
          "fas fa-fax",
          "fas fa-calculator",
          "fas fa-chart-line",
          "fas fa-chart-bar",
          "fas fa-chart-pie",
          "fas fa-chart-area",
          "fas fa-table",
          "fas fa-table-tennis",
          "fas fa-clipboard",
          "fas fa-clipboard-list",
          "fas fa-clipboard-check",
          "fas fa-folder",
          "fas fa-folder-open",
          "fas fa-folder-plus",
          "fas fa-folder-minus",
        ],
      },
      {
        category: "交通出行",
        icons: [
          "fas fa-car",
          "fas fa-car-alt",
          "fas fa-car-crash",
          "fas fa-car-side",
          "fas fa-bus",
          "fas fa-bus-alt",
          "fas fa-train",
          "fas fa-subway",
          "fas fa-tram",
          "fas fa-plane",
          "fas fa-plane-alt",
          "fas fa-plane-departure",
          "fas fa-plane-arrival",
          "fas fa-ship",
          "fas fa-anchor",
          "fas fa-compass",
          "fas fa-map",
          "fas fa-map-marked",
          "fas fa-map-marked-alt",
          "fas fa-map-pin",
          "fas fa-map-signs",
          "fas fa-route",
          "fas fa-road",
          "fas fa-street-view",
          "fas fa-walking",
          "fas fa-running",
        ],
      },
      {
        category: "科技网络",
        icons: [
          "fas fa-wifi",
          "fas fa-wifi-slash",
          "fas fa-broadcast-tower",
          "fas fa-satellite",
          "fas fa-satellite-dish",
          "fas fa-signal",
          "fas fa-signal-alt",
          "fas fa-signal-alt-slash",
          "fas fa-database",
          "fas fa-server",
          "fas fa-hdd",
          "fas fa-memory",
          "fas fa-microchip",
          "fas fa-microchip-alt",
          "fas fa-cpu",
          "fas fa-memory",
          "fas fa-hard-drive",
          "fas fa-usb",
          "fas fa-usb-drive",
          "fas fa-ethernet",
          "fas fa-network-wired",
          "fas fa-cloud",
          "fas fa-cloud-download",
          "fas fa-cloud-upload",
          "fas fa-cloud-rain",
        ],
      },
      {
        category: "生活娱乐",
        icons: [
          "fas fa-music",
          "fas fa-music-alt",
          "fas fa-headphones",
          "fas fa-headphones-alt",
          "fas fa-microphone",
          "fas fa-microphone-alt",
          "fas fa-microphone-slash",
          "fas fa-volume-up",
          "fas fa-volume-down",
          "fas fa-volume-mute",
          "fas fa-volume-off",
          "fas fa-tv",
          "fas fa-tv-alt",
          "fas fa-video",
          "fas fa-video-slash",
          "fas fa-camera",
          "fas fa-camera-alt",
          "fas fa-camera-retro",
          "fas fa-camera-rotate",
          "fas fa-photo-video",
          "fas fa-gamepad",
          "fas fa-joystick",
          "fas fa-dice",
          "fas fa-dice-d6",
          "fas fa-dice-d20",
          "fas fa-chess",
          "fas fa-chess-king",
          "fas fa-chess-queen",
          "fas fa-chess-rook",
        ],
      },
      {
        category: "工具设备",
        icons: [
          "fas fa-tools",
          "fas fa-toolbox",
          "fas fa-hammer",
          "fas fa-screwdriver",
          "fas fa-wrench",
          "fas fa-wrench-alt",
          "fas fa-cog",
          "fas fa-cogs",
          "fas fa-gear",
          "fas fa-gears",
          "fas fa-bolt",
          "fas fa-bolt-alt",
          "fas fa-plug",
          "fas fa-plug-alt",
          "fas fa-battery-full",
          "fas fa-battery-half",
          "fas fa-battery-quarter",
          "fas fa-battery-empty",
          "fas fa-lightbulb",
          "fas fa-lightbulb-on",
          "fas fa-lightbulb-off",
          "fas fa-lamp",
          "fas fa-lamp-desk",
          "fas fa-lamp-floor",
          "fas fa-lamp-street",
          "fas fa-lamp-table",
        ],
      },
      {
        category: "安全防护",
        icons: [
          "fas fa-shield",
          "fas fa-shield-alt",
          "fas fa-shield-check",
          "fas fa-shield-cross",
          "fas fa-shield-exclamation",
          "fas fa-shield-plus",
          "fas fa-shield-times",
          "fas fa-lock",
          "fas fa-unlock",
          "fas fa-lock-alt",
          "fas fa-unlock-alt",
          "fas fa-key",
          "fas fa-key-alt",
          "fas fa-fingerprint",
          "fas fa-id-card",
          "fas fa-id-card-alt",
          "fas fa-id-badge",
          "fas fa-id-badge-alt",
          "fas fa-passport",
          "fas fa-user-shield",
          "fas fa-user-lock",
          "fas fa-user-secret",
          "fas fa-user-ninja",
        ],
      },
    ];
  }

  /**
   * 验证编码唯一性（内部方法）
   */
  private async validateCodeUniqueness(
    code: string,
    excludeId?: number
  ): Promise<void> {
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
  private async generateTaskCode(
    category: string,
    name: string
  ): Promise<string> {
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
      检前: "before_check",
      检后: "after_check",
      随访: "followup",
      提醒: "reminder",
      任务: "task",
      VIP: "vip",
      普通: "normal",
      重要: "important",
      紧急: "urgent",
      健康: "health",
      管理: "management",
      系统: "system",
      客户: "customer",
      服务: "service",
      咨询: "consultation",
      预约: "appointment",
      回访: "callback",
      通知: "notification",
      报告: "report",
      分析: "analysis",
    };

    let result = text;

    // 替换已知的中文词汇
    for (const [chinese, english] of Object.entries(translationMap)) {
      result = result.replace(new RegExp(chinese, "g"), english);
    }

    // 移除剩余的中文字符和特殊字符，只保留字母数字和下划线
    result = result.replace(/[^\w]/g, "");

    // 如果结果为空或太短，使用默认值
    if (!result || result.length < 2) {
      result = "task";
    }

    return result.toLowerCase();
  }

  /**
   * 检查编码是否已存在
   */
  private async isCodeExists(code: string): Promise<boolean> {
    const existing = await this.followupTaskDictRepository.findOne({
      where: { code },
    });
    return !!existing;
  }

  /**
   * 软删除任务字典（设置 is_active = 0）
   */
  async softDelete(id: number): Promise<void> {
    const taskDict = await this.findOne(id);
    if (!taskDict) {
      throw new NotFoundException("任务字典不存在");
    }

    await this.followupTaskDictRepository.update(id, {
      is_active: false,
      update_time: new Date(),
    });
  }

  /**
   * 恢复已删除的任务字典
   */
  async restore(id: number): Promise<FollowupTaskDict> {
    const taskDict = await this.followupTaskDictRepository.findOne({
      where: { id },
    });

    if (!taskDict) {
      throw new NotFoundException("任务字典不存在");
    }

    await this.followupTaskDictRepository.update(id, {
      is_active: true,
      update_time: new Date(),
    });

    return this.findOne(id);
  }

  /**
   * 切换任务字典的启用/禁用状态
   */
  async toggleStatus(id: number): Promise<FollowupTaskDict> {
    const taskDict = await this.findOne(id);
    if (!taskDict) {
      throw new NotFoundException("任务字典不存在");
    }

    const newStatus = taskDict.is_active ? false : true;
    await this.followupTaskDictRepository.update(id, {
      is_active: newStatus,
      update_time: new Date(),
    });

    return this.findOne(id);
  }

  /**
   * 硬删除任务字典（仅系统管理员）
   */
  async hardDelete(id: number): Promise<void> {
    const taskDict = await this.findOne(id);
    if (!taskDict) {
      throw new NotFoundException("任务字典不存在");
    }

    await this.followupTaskDictRepository.delete(id);
  }

  /**
   * 获取所有任务字典（包括已删除的）
   */
  async findAllWithDeleted(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: { sort_order: "ASC", create_time: "DESC" },
    });
  }
}
