import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTask } from "../../followup-task/entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";

/**
 * 去重检查服务
 * 根据不同策略检查是否应该生成任务
 */
@Injectable()
export class DeduplicationService {
  private readonly logger = new Logger(DeduplicationService.name);

  constructor(
    @InjectRepository(FollowupTask)
    private readonly taskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private readonly taskDictRepository: Repository<FollowupTaskDict>
  ) {}

  /**
   * 检查是否应该生成任务（去重检查）
   * @param customerId - 客户ID
   * @param taskTypeCode - 任务类型编码
   * @param strategy - 去重策略
   * @param checkTaskCodes - 需要检查的任务类型编码列表
   * @returns 是否应该生成任务
   */
  async shouldGenerateTask(
    customerId: number,
    taskTypeCode: string,
    strategy:
      | "NONE"
      | "CHECK_TODAY"
      | "CHECK_TODAY_SAME_TYPE"
      | "CHECK_TODAY_ANY_TYPE",
    checkTaskCodes?: string[]
  ): Promise<boolean> {
    this.logger.debug(
      `检查客户 ${customerId} 的任务 ${taskTypeCode}，策略: ${strategy}`
    );

    try {
      switch (strategy) {
        case "NONE":
          // 不检查，直接生成
          return true;

        case "CHECK_TODAY":
          // 检查当天是否已有相同类型的任务（任何状态）
          return await this.checkTodaySameType(customerId, taskTypeCode, false);

        case "CHECK_TODAY_SAME_TYPE":
          // 检查当天是否已有相同类型的任务（仅pending状态）
          return await this.checkTodaySameType(customerId, taskTypeCode, true);

        case "CHECK_TODAY_ANY_TYPE":
          // 检查当天是否已有指定类型列表中的任何任务
          return await this.checkTodayAnyType(
            customerId,
            checkTaskCodes || [taskTypeCode]
          );

        default:
          this.logger.warn(`未知的去重策略: ${strategy}`);
          return true;
      }
    } catch (error) {
      this.logger.error(`去重检查失败: ${error.message}`);
      // 出错时默认允许生成
      return true;
    }
  }

  /**
   * 检查当天是否已有相同类型的任务
   */
  private async checkTodaySameType(
    customerId: number,
    taskTypeCode: string,
    onlyPending: boolean
  ): Promise<boolean> {
    const today = new Date();
    const dayStart = new Date(today);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(today);
    dayEnd.setHours(23, 59, 59, 999);

    const query = this.taskRepository
      .createQueryBuilder("task")
      .leftJoin("task.dict", "dict")
      .where("task.customer_id = :customerId", { customerId })
      .andWhere(
        "task.create_time >= :dayStart AND task.create_time <= :dayEnd",
        {
          dayStart,
          dayEnd,
        }
      )
      .andWhere("dict.code = :taskTypeCode", { taskTypeCode });

    if (onlyPending) {
      query.andWhere("task.status = :status", { status: "pending" });
    }

    const count = await query.getCount();

    this.logger.debug(
      `客户 ${customerId} 当天已有 ${count} 个 ${taskTypeCode} 任务${onlyPending ? "（pending）" : ""}`
    );

    // 如果已存在，则不应该生成
    return count === 0;
  }

  /**
   * 检查当天是否已有指定类型列表中的任何任务
   */
  private async checkTodayAnyType(
    customerId: number,
    taskTypeCodes: string[]
  ): Promise<boolean> {
    if (!taskTypeCodes || taskTypeCodes.length === 0) {
      return true;
    }

    const today = new Date();
    const dayStart = new Date(today);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(today);
    dayEnd.setHours(23, 59, 59, 999);

    const count = await this.taskRepository
      .createQueryBuilder("task")
      .leftJoin("task.dict", "dict")
      .where("task.customer_id = :customerId", { customerId })
      .andWhere(
        "task.create_time >= :dayStart AND task.create_time <= :dayEnd",
        {
          dayStart,
          dayEnd,
        }
      )
      .andWhere("dict.code IN (:...taskTypeCodes)", { taskTypeCodes })
      .getCount();

    this.logger.debug(
      `客户 ${customerId} 当天已有 ${count} 个任务（类型: ${taskTypeCodes.join(", ")}）`
    );

    // 如果已存在任何一种类型，则不应该生成
    return count === 0;
  }

  /**
   * 检查指定日期范围内是否已有任务
   * @param customerId - 客户ID
   * @param startDateTime - 任务开始时间
   * @param endDateTime - 任务结束时间
   * @param taskTypeCodes - 需要检查的任务类型编码列表
   * @returns 是否应该生成任务（true=应该生成，false=已存在）
   */
  async shouldGenerateTaskByDateRange(
    customerId: number,
    startDateTime: Date,
    endDateTime: Date,
    taskTypeCodes: string[]
  ): Promise<boolean> {
    if (!taskTypeCodes || taskTypeCodes.length === 0) {
      return true;
    }

    const count = await this.taskRepository
      .createQueryBuilder("task")
      .leftJoin("task.dict", "dict")
      .where("task.customer_id = :customerId", { customerId })
      .andWhere(
        "(task.startDateTime <= :endDateTime AND task.endDateTime >= :startDateTime)",
        {
          startDateTime,
          endDateTime,
        }
      )
      .andWhere("dict.code IN (:...taskTypeCodes)", { taskTypeCodes })
      .andWhere("task.status = :status", { status: "pending" })
      .getCount();

    this.logger.debug(
      `客户 ${customerId} 在 ${startDateTime.toISOString()} - ${endDateTime.toISOString()} 已有 ${count} 个任务（类型: ${taskTypeCodes.join(", ")}）`
    );

    // 如果已存在任务，则不应该生成
    return count === 0;
  }

  /**
   * 查找指定日期范围内已存在的任务
   * @param customerId - 客户ID
   * @param startDateTime - 任务开始时间
   * @param endDateTime - 任务结束时间
   * @param taskTypeCodes - 需要检查的任务类型编码列表
   * @returns 已存在的任务（如果存在多个，返回优先级最高的一个）
   */
  async findExistingTask(
    customerId: number,
    startDateTime: Date,
    endDateTime: Date,
    taskTypeCodes: string[]
  ): Promise<FollowupTask | null> {
    if (!taskTypeCodes || taskTypeCodes.length === 0) {
      return null;
    }

    const tasks = await this.taskRepository
      .createQueryBuilder("task")
      .leftJoinAndSelect("task.dict", "dict")
      .where("task.customer_id = :customerId", { customerId })
      .andWhere(
        "(task.startDateTime <= :endDateTime AND task.endDateTime >= :startDateTime)",
        {
          startDateTime,
          endDateTime,
        }
      )
      .andWhere("dict.code IN (:...taskTypeCodes)", { taskTypeCodes })
      .andWhere("task.status IN (:...statuses)", {
        statuses: ["pending", "processing"],
      })
      .getMany();

    if (tasks.length === 0) {
      return null;
    }

    // 按优先级排序返回最高优先级的一个
    // high > normal > low
    const priorityWeight = {
      high: 3,
      normal: 2,
      low: 1,
    };

    return tasks.sort((a, b) => {
      const wa = priorityWeight[a.priority] || 0;
      const wb = priorityWeight[b.priority] || 0;
      return wb - wa; // 降序
    })[0];
  }

  /**
   * 查找指定日期范围内已存在的任何任务（不限类型）
   * @param customerId - 客户ID
   * @param startDateTime - 任务开始时间
   * @param endDateTime - 任务结束时间
   * @returns 已存在的任务（如果存在多个，返回优先级最高的一个）
   */
  async findAnyTaskByDate(
    customerId: number,
    startDateTime: Date,
    endDateTime: Date
  ): Promise<FollowupTask | null> {
    const tasks = await this.taskRepository
      .createQueryBuilder("task")
      .leftJoinAndSelect("task.dict", "dict")
      .where("task.customer_id = :customerId", { customerId })
      .andWhere(
        "(task.startDateTime <= :endDateTime AND task.endDateTime >= :startDateTime)",
        {
          startDateTime,
          endDateTime,
        }
      )
      // 🔧 修复：不再限制状态，即使任务已完成，同一时间段也应该合并
      // 原来的逻辑会导致：如果任务已完成，再次执行规则时会创建重复任务
      // .andWhere("task.status IN (:...statuses)", {
      //   statuses: ["pending", "processing"],
      // })
      .getMany();

    if (tasks.length === 0) {
      return null;
    }

    // 按优先级排序返回最高优先级的一个
    // 优先返回未完成的任务，如果都已完成，则返回最高优先级的
    const priorityWeight = {
      high: 3,
      normal: 2,
      low: 1,
    };

    return tasks.sort((a, b) => {
      // 优先级1: 未完成的任务优先
      const aActive = a.status === "pending" || a.status === "processing" ? 1 : 0;
      const bActive = b.status === "pending" || b.status === "processing" ? 1 : 0;
      if (aActive !== bActive) {
        return bActive - aActive;
      }

      // 优先级2: 任务优先级
      const wa = priorityWeight[a.priority] || 0;
      const wb = priorityWeight[b.priority] || 0;
      if (wa !== wb) {
        return wb - wa;
      }

      // 优先级3: merge_priority
      return (b.dict?.merge_priority || 0) - (a.dict?.merge_priority || 0);
    })[0];
  }

  /**
   * 批量检查多个客户的去重情况
   */
  async batchCheck(
    checks: Array<{
      customerId: number;
      taskTypeCode: string;
      strategy: string;
      checkTaskCodes?: string[];
    }>
  ): Promise<Map<number, boolean>> {
    const results = new Map<number, boolean>();

    for (const check of checks) {
      const shouldGenerate = await this.shouldGenerateTask(
        check.customerId,
        check.taskTypeCode,
        check.strategy as any,
        check.checkTaskCodes
      );
      results.set(check.customerId, shouldGenerate);
    }

    return results;
  }
}
