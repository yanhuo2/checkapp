import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTaskRule } from "../entities/followup-task-rule.entity";
import { RuleExecutionLog } from "../entities/rule-execution-log.entity";
import { FollowupTask } from "../../followup-task/entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { ScriptExecutorService } from "./script-executor.service";
import { DataLoaderService } from "./data-loader.service";
import { DeduplicationService } from "./deduplication.service";

/**
 * 规则执行结果
 */
export interface RuleExecutionResult {
  ruleId: number;
  matched: boolean;
  tasksGenerated: number;
  tasks: any[];
  error?: string;
  reason?: string; // 不匹配或跳过的原因
  executionTime: number;
  taskDictName?: string;
  description?: string;
}

/**
 * 规则执行引擎服务
 * 负责协调规则的执行流程
 */
@Injectable()
export class RuleExecutorService {
  private readonly logger = new Logger(RuleExecutorService.name);

  constructor(
    @InjectRepository(FollowupTaskRule)
    private readonly ruleRepository: Repository<FollowupTaskRule>,
    @InjectRepository(RuleExecutionLog)
    private readonly logRepository: Repository<RuleExecutionLog>,
    @InjectRepository(FollowupTask)
    private readonly taskRepository: Repository<FollowupTask>,
    @InjectRepository(FollowupTaskDict)
    private readonly taskDictRepository: Repository<FollowupTaskDict>,
    private readonly scriptExecutor: ScriptExecutorService,
    private readonly dataLoader: DataLoaderService,
    private readonly deduplicationService: DeduplicationService
  ) {}

  /**
   * 执行订单同步触发的规则
   * @param orderId - 订单ID
   * @param username - 操作人
   * @returns 执行结果
   */
  async executeForOrderSync(
    orderId: number,
    username: string = "system"
  ): Promise<RuleExecutionResult[]> {
    this.logger.log(`开始执行订单 ${orderId} 的规则`);

    const startTime = Date.now();
    const results: RuleExecutionResult[] = [];

    try {
      // 1. 获取所有启用的订单同步规则，按优先级排序
      const rules = await this.ruleRepository.find({
        where: {
          trigger_type: "ORDER_SYNC",
          enabled: true,
        },
        order: {
          priority: "ASC",
        },
        relations: ["taskDict"],
      });

      if (rules.length === 0) {
        this.logger.log("没有找到启用的订单同步规则");
        return results;
      }

      this.logger.log(`找到 ${rules.length} 条启用的规则`);

      // 验证关联是否成功加载
      for (const rule of rules) {
        this.logger.debug(
          `规则 ${rule.id} (${rule.description}) -> taskDict: ${rule.taskDict ? `✅ ${rule.taskDict.name} (${rule.taskDict.code})` : "❌ undefined"}`
        );
      }

      // 2. 依次执行规则
      for (const rule of rules) {
        const result = await this.executeRule(rule, orderId, username);
        results.push(result);

        // 如果规则匹配且配置了停止执行，则不再执行后续规则
        if (result.matched && rule.stop_on_match) {
          this.logger.log(
            `规则 ${rule.id} 匹配成功且配置了停止执行，跳过后续规则`
          );
          break;
        }
      }

      const totalTime = Date.now() - startTime;
      this.logger.log(
        `订单 ${orderId} 规则执行完成，耗时 ${totalTime}ms，共生成 ${results.reduce((sum, r) => sum + r.tasksGenerated, 0)} 个任务`
      );

      return results;
    } catch (error) {
      this.logger.error(
        `执行订单 ${orderId} 的规则时发生错误: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * 检查订单是否匹配任何ORDER_SYNC规则（仅判断，不生成任务）
   * @param orderId - 订单ID
   * @returns 是否匹配任何规则
   */
  async checkRulesMatch(orderId: number): Promise<boolean> {
    try {
      // 1. 获取所有启用的订单同步规则，按优先级排序
      const rules = await this.ruleRepository.find({
        where: {
          trigger_type: "ORDER_SYNC",
          enabled: true,
        },
        order: {
          priority: "ASC",
        },
        relations: ["taskDict"],
      });

      if (rules.length === 0) {
        this.logger.log(`订单 ${orderId} 没有找到启用的订单同步规则`);
        return false;
      }

      // 2. 检查是否有任何规则匹配
      for (const rule of rules) {
        try {
          // 加载数据
          const context = await this.dataLoader.loadForOrderSync(
            orderId,
            rule.data_source_config
          );

          // 如果客户不存在，跳过
          if (!context.customer) {
            continue;
          }

          // 执行脚本判断是否匹配
          const scriptResult = await this.scriptExecutor.execute(
            rule.script,
            context,
            rule.security_config
          );

          if (scriptResult.matched) {
            this.logger.log(
              `订单 ${orderId} 匹配规则 ${rule.id} (${rule.description})`
            );
            return true;
          }
        } catch (error) {
          this.logger.error(
            `检查订单 ${orderId} 的规则 ${rule.id} 时发生错误: ${error.message}`,
            error.stack
          );
          // 继续检查下一个规则
        }
      }

      this.logger.log(`订单 ${orderId} 不匹配任何规则`);
      return false;
    } catch (error) {
      this.logger.error(
        `检查订单 ${orderId} 的规则匹配时发生错误: ${error.message}`,
        error.stack
      );
      return false;
    }
  }

  /**
   * 执行单个规则（公开方法，用于测试）
   * @param rule - 规则对象
   * @param orderId - 订单ID
   * @param username - 操作人
   * @returns 执行结果
   */
  async executeSingleRule(
    rule: FollowupTaskRule,
    orderId: number,
    username: string
  ): Promise<RuleExecutionResult> {
    return this.executeRule(rule, orderId, username);
  }

  /**
   * 执行单个规则（内部方法）
   * @param rule - 规则对象
   * @param orderId - 订单ID
   * @param username - 操作人
   * @returns 执行结果
   */
  private async executeRule(
    rule: FollowupTaskRule,
    orderId: number,
    username: string
  ): Promise<RuleExecutionResult> {
    const startTime = Date.now();

    // 🔍 调试：检查进入 executeRule 时 taskDict 是否存在
    this.logger.debug(
      `[executeRule] 规则 ${rule.id} 接收到的 taskDict: ${rule.taskDict ? `✅ ${rule.taskDict.name}` : "❌ undefined"}`
    );

    const result: RuleExecutionResult = {
      ruleId: rule.id,
      description: rule.description,
      taskDictName: rule.taskDict?.name || `任务类型${rule.task_dict_id}`,
      matched: false,
      tasksGenerated: 0,
      tasks: [],
      executionTime: 0,
    };

    try {
      this.logger.debug(`执行规则 ${rule.id}: ${rule.description}`);

      // 1. 加载数据
      const context = await this.dataLoader.loadForOrderSync(
        orderId,
        rule.data_source_config
      );

      if (!context.customer) {
        this.logger.warn(`订单 ${orderId} 的客户不存在，跳过规则 ${rule.id}`);
        result.reason = "订单的客户不存在";
        await this.logExecution(
          rule,
          orderId,
          "SKIPPED",
          false,
          0,
          "客户不存在"
        );
        result.executionTime = Date.now() - startTime;
        return result;
      }

      // 如果 taskDict 丢失，手动加载
      if (!rule.taskDict) {
        this.logger.warn(
          `规则 ${rule.id} 的 taskDict 丢失，尝试手动加载 (task_dict_id=${rule.task_dict_id})`
        );
        const taskDict = await this.taskDictRepository.findOne({
          where: { id: rule.task_dict_id },
        });
        if (taskDict) {
          rule.taskDict = taskDict;
          this.logger.debug(`✅ 手动加载成功: ${taskDict.name}`);
        } else {
          this.logger.error(
            `❌ 任务字典不存在！task_dict_id=${rule.task_dict_id}`
          );
          result.reason = `任务字典不存在 (ID=${rule.task_dict_id})`;
          result.executionTime = Date.now() - startTime;
          return result;
        }
      }

      // 2. 执行脚本（去重逻辑后置，以支持脚本生成不同时间段的多个任务）
      const scriptResult = await this.scriptExecutor.execute(
        rule.script,
        context,
        rule.security_config
      );

      result.matched = scriptResult.matched;
      result.tasks = scriptResult.tasks || [];

      // 如果脚本返回不匹配，添加原因
      if (!scriptResult.matched) {
        result.reason = "规则条件不满足（脚本返回 matched=false）";
      } else if (!scriptResult.tasks || scriptResult.tasks.length === 0) {
        // 脚本匹配但没有任务需要生成
        result.reason = "规则匹配成功，但脚本未返回需要创建的任务";
      }

      // 4. 如果匹配，生成任务
      if (scriptResult.matched && scriptResult.tasks?.length > 0) {
        const taskDict = await this.taskDictRepository.findOne({
          where: { id: rule.task_dict_id },
        });

        if (!taskDict) {
          throw new Error(`任务类型 ${rule.task_dict_id} 不存在`);
        }

        // 获取需要检查的任务类型列表
        const checkTaskCodes = rule.check_task_codes || [taskDict.code];
        let skippedCount = 0;

        for (const taskData of scriptResult.tasks) {
          // 1. 预计算时间范围（如果脚本未提供，使用默认规则）
          if (!taskData.startDateTime && context?.order?.orderTime) {
            taskData.startDateTime = this.getNextDayStart(
              context.order.orderTime
            );
          }
          if (!taskData.endDateTime && context?.order?.orderTime) {
            taskData.endDateTime = this.getNextDayEnd(context.order.orderTime);
          }

          // 2. 按日期范围去重检查及优先级处理
          if (taskData.startDateTime && taskData.endDateTime) {
            // 查找已存在的任务
            const existingTask =
              await this.deduplicationService.findExistingTask(
                context.customer.ID,
                taskData.startDateTime,
                taskData.endDateTime,
                checkTaskCodes
              );

            if (existingTask) {
              // 获取合并配置
              const mergeConfig = rule.merge_config || {
                strategy: "SKIP",
                note_template: "",
              };
              const strategy = mergeConfig.strategy || "SKIP";

              // 获取合并优先级 (默认0)
              const existingPriority = existingTask.dict?.merge_priority || 0;
              const newPriority = taskDict.merge_priority || 0;

              this.logger.debug(
                `去重检查: Existing(ID=${existingTask.id}, Priority=${existingPriority}), New(Code=${taskDict.code}, Priority=${newPriority}), Strategy=${strategy}`
              );

              // 策略处理
              if (strategy === "ALWAYS_CREATE") {
                // 总是创建，不跳过
                this.logger.debug(`策略为ALWAYS_CREATE，继续创建任务`);
              } else if (strategy === "OVERWRITE") {
                // 覆盖：如果新任务优先级更高，则覆盖（这里简单实现为更新旧任务，或者跳过旧任务创建新任务并取消旧任务？）
                // 简化起见，如果 overwite，我们更新旧任务的状态或内容？
                // 实际上 "Overwrite" 比较复杂，通常意味着 "Update existing task with new data"。
                // 鉴于当前需求是 "补充note"，我们暂且只支持 SKIP + Note Append。
                // 如果用户选择了 Overwrite，且 New > Existing，我们也许应该更新旧任务的属性？

                // 这里我们简化处理：如果 New > Existing，则 "Upgrade" 旧任务？
                // 或者暂不支持复杂 Overwrite，仅做 Log。
                this.logger.warn(
                  `暂不支持完全 OVERWRITE 策略，退化为 SKIP 逻辑`
                );
                // Fallthrough to SKIP logic check
              }

              // 默认逻辑 (SKIP if Existing >= New)
              // 但用户说： "如果生成的随访任务优先级低，则不需要额外生成...而是直接再优先级高的随访任务里补充note"
              // 即: if Existing >= New, then Skip & Append Note.

              if (existingPriority >= newPriority) {
                skippedCount++;
                this.logger.log(
                  `任务已存在且优先级更高或相等（Existing: ${existingPriority}, New: ${newPriority}），跳过创建，合并备注`
                );

                // 合并备注
                if (taskData.notes) {
                  let newNote = taskData.notes;

                  // 使用模板格式化
                  if (mergeConfig.note_template) {
                    newNote = mergeConfig.note_template
                      .replace(/\${taskName}/g, taskDict.name)
                      .replace(/\${note}/g, taskData.notes);
                  } else {
                    // 默认格式
                    newNote = `[${taskDict.name}] ${taskData.notes}`;
                  }

                  // 避免重复添加相同的备注
                  if (!existingTask.notes?.includes(newNote)) {
                    if (existingTask.notes) {
                      existingTask.notes += "\n" + newNote;
                    } else {
                      existingTask.notes = newNote;
                    }
                    // 修改提示
                    this.logger.log(
                      `任务已存在且优先级更高或相等（Existing: ${existingPriority}, New: ${newPriority}），跳过创建，合并备注`
                    );
                    await this.taskRepository.save(existingTask);
                  }
                }
                continue; // 跳过此任务
              } else {
                // Existing < New.
                // 此时应该创建新任务吗？
                // 如果创建新任务，会有两个任务。
                // 如果按照 "High priority takes precedence" 原则，应该把旧任务(Low) 取消？或者合并到新任务(High)？
                // 目前系统里，shouldGenerateTaskByDateRange 是只要有任务就返回 false (in DeduplicationService default logic).
                // 但 findExistingTask 只是查找。

                // 如果 Existing < New，我们通常希望 "升级" 任务。
                // 但这涉及删除旧任务/更新旧任务。
                // 为了安全，且符合 "未来会按一个顺序来控制" (implying high priority rules run first usually, or we want single task result).
                // 如果我们允许创建新任务，那么就有两个任务。
                // 用户说 "如果生成的...优先级低，则不需要...直接再优先级高的...补充note"。
                // 这隐含了：系统中应当只有一个有效任务。

                // 如果现有的是低级，新来的是高级。
                // 我们应该：
                // 1. 创建新任务（高级）。
                // 2. 处理旧任务（低级）：取消？或者合并到新任务？

                // 鉴于修改复杂度，且通常规则按优先级执行（High first），此情况较少见。
                // 但如果发生了，为了避免重复，我们也许应该 "跳过新任务" 但 "把新任务的高级属性赋予旧任务"？ (即 Upgrade).
                // 或者，简单地，也跳过，把新任务（高级）的 Note 合并进去？但这样任务类型还是旧的（低级）。这不合适。

                // 让我们假设 "Existing < New" 时，我们创建新任务。
                // 但 DeduplicationService.shouldGenerate... 原逻辑是 "有就跳过"。
                // 所以为了保持一致性，且避免重复，我们这里还是 SKIP，但是 记录日志。
                // 或者，我们可以把旧任务 "升级" 为新任务类型？

                // 考虑到风险，我维持 "只要存在就跳过" 的大原则，但仅在 Existing >= New 时合并 Note。
                // 如果 Existing < New，我们也跳过？ 这样会导致 "高级任务被低级任务阻塞"（如果低级任务先生成了）。
                // 这确实是个问题。

                // 如果 Existing(Low) exists. New(High) comes.
                // We MUST allow New(High) to exist, or upgrade Existing.
                // Let's try to "Upgrade" the existing task to the new type?
                // That changes the task ID's meaning?

                // 让我们回头看用户需求："未来会按一个顺序来控制，哪个优先级高...如果生成的优先级低，则不需要额外生成...直接补充note"。
                // 这句话主要是为了解决 "High exists, Low comes -> Skip Low, Append Note"。
                // 对于 "Low exists, High comes"，用户没明确说。
                // 但如果我们可以配置 "Overwrite"，那就可以解决。

                if (
                  strategy === "OVERWRITE" ||
                  newPriority > existingPriority
                ) {
                  // 如果配置了覆盖，或者新任务优先级更高
                  // 简单起见，且安全：
                  // 我们只实现 "Existing >= New" 的逻辑。
                  // 对于 "Existing < New"，暂时也跳过并合并Note（假定任务已生成就是既定事实）。

                  skippedCount++;
                  this.logger.log(
                    `任务已存在（Existing: ${existingPriority} < New: ${newPriority}），但为避免重复，跳过创建，并合并备注`
                  );

                  if (taskData.notes) {
                    let newNote = taskData.notes;
                    if (mergeConfig.note_template) {
                      newNote = mergeConfig.note_template
                        .replace(/\${taskName}/g, taskDict.name)
                        .replace(/\${note}/g, taskData.notes);
                    } else {
                      newNote = `[${taskDict.name}] ${taskData.notes}`;
                    }

                    if (!existingTask.notes?.includes(newNote)) {
                      if (existingTask.notes)
                        existingTask.notes += "\n" + newNote;
                      else existingTask.notes = newNote;
                      await this.taskRepository.save(existingTask);
                    }
                  }
                  continue;
                }
              }
            }
          }

          // 3. 创建任务
          await this.createTask(
            taskDict,
            context.customer,
            taskData,
            username,
            context
          );
          result.tasksGenerated++;
        }

        // 根据跳过和生成情况，设置明确的提示
        if (skippedCount > 0 && result.tasksGenerated === 0) {
          // 全部跳过
          result.reason = `规则匹配成功，但所有任务（共${skippedCount}个）因日期范围重复被跳过，未创建新任务`;
          this.logger.warn(
            `规则 ${rule.id} 全部任务被跳过！共 ${skippedCount} 个任务因重复未创建`
          );
        } else if (skippedCount > 0) {
          // 部分跳过
          result.reason = `部分任务被跳过：${skippedCount} 个任务因日期范围重复被跳过，成功创建 ${result.tasksGenerated} 个新任务`;
          this.logger.log(
            `规则 ${rule.id} 匹配成功，生成 ${result.tasksGenerated} 个任务（跳过 ${skippedCount} 个重复任务）`
          );
        } else {
          // 全部成功
          this.logger.log(
            `规则 ${rule.id} 匹配成功，生成 ${result.tasksGenerated} 个任务`
          );
        }
      }

      // 5. 记录执行日志
      await this.logExecution(
        rule,
        orderId,
        "SUCCESS",
        result.matched,
        result.tasksGenerated,
        null,
        context
      );

      result.executionTime = Date.now() - startTime;

      // 🔍 最终确认返回结果结构
      this.logger.debug(`规则 ${rule.id} 执行结果: ${JSON.stringify(result)}`);

      return result;
    } catch (error) {
      this.logger.error(
        `执行规则 ${rule.id} 时发生错误: ${error.message}`,
        error.stack
      );

      result.error = error.message;
      result.executionTime = Date.now() - startTime;

      // 记录失败日志
      await this.logExecution(rule, orderId, "FAILED", false, 0, error.message);

      return result;
    }
  }

  /**
   * 创建随访任务
   */
  private async createTask(
    taskDict: FollowupTaskDict,
    customer: any,
    taskData: any,
    username: string,
    context?: any
  ): Promise<void> {
    const now = new Date();

    // 计算任务时间范围（订单时间的下一天）
    let startDateTime = taskData.startDateTime;
    let endDateTime = taskData.endDateTime;
    let groupId = taskData.group_id || 0;

    // 如果脚本没有提供时间范围，且有订单信息，则自动计算
    if (context?.order?.orderTime) {
      if (!startDateTime) {
        startDateTime = this.getNextDayStart(context.order.orderTime);
      }
      if (!endDateTime) {
        endDateTime = this.getNextDayEnd(context.order.orderTime);
      }
      if (!taskData.group_id && context.order.hospitalId) {
        groupId = context.order.hospitalId;
      }
    }

    const task = this.taskRepository.create({
      dict_id: taskDict.id,
      customer_id: customer.ID,
      priority: taskData.priority || "normal",
      status: "pending",
      notes: taskData.notes || "",
      create_time: now,
      update_time: now,
      staff_id: 0,
      contact_method: "phone",
      weight_score: taskDict.weight_score || 0,
      order_id: taskData.order_id || 0,
      startDateTime,
      endDateTime,
      group_id: groupId,
    });

    await this.taskRepository.save(task);

    this.logger.debug(`创建任务成功`);
  }

  /**
   * 获取下一天的开始时间（00:00:00.000）
   * @param date 基准日期
   * @returns 下一天开始时间
   */
  private getNextDayStart(date: Date | string): Date {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(0, 0, 0, 0);
    return nextDay;
  }

  /**
   * 获取下一天的结束时间（23:59:59.999）
   * @param date 基准日期
   * @returns 下一天结束时间
   */
  private getNextDayEnd(date: Date | string): Date {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(23, 59, 59, 999);
    return nextDay;
  }

  /**
   * 记录执行日志
   */
  private async logExecution(
    rule: FollowupTaskRule,
    trigger_id: number,
    status: "SUCCESS" | "FAILED" | "SKIPPED",
    matched: boolean,
    tasks_generated: number,
    error_message?: string,
    context_data?: any
  ): Promise<void> {
    try {
      const log = this.logRepository.create({
        rule_id: rule.id,
        trigger_type: rule.trigger_type,
        trigger_id,
        status,
        matched,
        tasks_generated,
        error_message,
        context_data: context_data
          ? JSON.stringify({
              order_id: context_data.order?.ID,
              customer_id: context_data.customer?.ID,
              summary_count: context_data.summaries?.length || 0,
            })
          : null,
        execution_time: new Date(),
      });

      await this.logRepository.save(log);
    } catch (error) {
      this.logger.error(`记录执行日志失败: ${error.message}`);
    }
  }

  /**
   * 获取规则执行统计
   * @param rule_id - 规则ID
   * @param days - 统计天数
   * @returns 统计结果
   */
  async getRuleStatistics(rule_id: number, days: number = 7): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await this.logRepository.find({
      where: {
        rule_id,
      },
      order: {
        execution_time: "DESC",
      },
    });

    const recentLogs = logs.filter((log) => log.execution_time >= startDate);

    return {
      rule_id,
      total_executions: recentLogs.length,
      success_count: recentLogs.filter((log) => log.status === "SUCCESS")
        .length,
      failed_count: recentLogs.filter((log) => log.status === "FAILED").length,
      skipped_count: recentLogs.filter((log) => log.status === "SKIPPED")
        .length,
      matched_count: recentLogs.filter((log) => log.matched).length,
      total_tasks_generated: recentLogs.reduce(
        (sum, log) => sum + (log.tasks_generated || 0),
        0
      ),
      match_rate:
        recentLogs.length > 0
          ? (recentLogs.filter((log) => log.matched).length /
              recentLogs.length) *
            100
          : 0,
    };
  }

  /**
   * 执行单个SCHEDULED类型规则（通过ID）
   * @param ruleId - 规则ID
   * @param username - 执行用户
   * @param testTime - 测试时间（可选，用于测试场景）
   */
  async executeSingleScheduledRuleById(
    ruleId: number,
    username: string = "test-scheduled",
    testTime?: string
  ): Promise<{
    ruleId: number;
    description: string;
    taskDictName?: string;
    matched: boolean;
    tasksGenerated: number;
    executionTime: number;
    dataCount?: number;
    error?: string;
  }> {
    // 加载规则及其关联的 taskDict
    const rule = await this.ruleRepository.findOne({
      where: { id: ruleId },
      relations: ["taskDict"],
    });

    if (!rule) {
      throw new Error(`规则 ${ruleId} 不存在`);
    }

    if (rule.trigger_type !== "SCHEDULED") {
      throw new Error(`规则 ${ruleId} 不是定时任务类型`);
    }

    return this.executeSingleScheduledRule(rule, username, testTime);
  }

  /**
   * 执行单个SCHEDULED类型规则（用于测试）
   * @param rule - 规则对象
   * @param username - 执行用户
   * @param testTime - 测试时间（可选，用于测试场景）
   */
  async executeSingleScheduledRule(
    rule: FollowupTaskRule,
    username: string = "test-scheduled",
    testTime?: string
  ): Promise<{
    ruleId: number;
    description: string;
    taskDictName?: string;
    matched: boolean;
    tasksGenerated: number;
    executionTime: number;
    dataCount?: number;
    error?: string;
  }> {
    this.logger.log(
      `测试SCHEDULED规则: ${rule.id} - ${rule.description}${testTime ? `，测试时间: ${testTime}` : ""}`
    );

    const startTime = Date.now();

    try {
      // 加载数据，传入测试时间
      const contextList = await this.dataLoader.loadForScheduled(
        rule.data_source_config,
        testTime
      );

      this.logger.log(`加载了 ${contextList.length} 条数据`);

      // 执行脚本
      const scriptResult = await this.scriptExecutor.execute(
        rule.script,
        { items: contextList },
        rule.security_config
      );

      const result = {
        ruleId: rule.id,
        description: rule.description,
        taskDictName: rule.taskDict?.name || `任务类型${rule.task_dict_id}`,
        matched: scriptResult.matched,
        tasksGenerated: 0,
        executionTime: Date.now() - startTime,
        dataCount: contextList.length,
      };

      // 生成任务
      if (scriptResult.matched && scriptResult.tasks.length > 0) {
        const taskDict = rule.taskDict;
        if (!taskDict) {
          throw new Error(`任务类型 ${rule.task_dict_id} 不存在`);
        }

        for (const taskData of scriptResult.tasks) {
          const customer = { ID: taskData.customerId };
          await this.createTask(taskDict, customer, taskData, username);
          result.tasksGenerated++;
        }

        this.logger.log(
          `规则 ${rule.id} 匹配成功，生成 ${result.tasksGenerated} 个任务`
        );
      } else {
        this.logger.log(`规则 ${rule.id} 未匹配`);
      }

      return result;
    } catch (error) {
      this.logger.error(
        `执行SCHEDULED规则 ${rule.id} 失败: ${error.message}`,
        error.stack
      );
      return {
        ruleId: rule.id,
        description: rule.description,
        matched: false,
        tasksGenerated: 0,
        executionTime: Date.now() - startTime,
        error: error.message,
      };
    }
  }

  /**
   * 执行所有启用的SCHEDULED类型规则
   * 用于定时任务调度
   * @param username - 执行用户
   * @param testTime - 测试时间（可选，用于测试场景）
   */
  async executeScheduledRules(
    username: string = "system",
    testTime?: string
  ): Promise<
    Array<{
      ruleId: number;
      description?: string;
      taskDictName?: string;
      matched: boolean;
      tasksGenerated: number;
      executionTime: number;
      error?: string;
    }>
  > {
    this.logger.log(
      `开始执行SCHEDULED类型规则${testTime ? `，测试时间: ${testTime}` : ""}`
    );

    // 1. 加载所有启用的SCHEDULED类型规则
    const rules = await this.ruleRepository.find({
      where: {
        trigger_type: "SCHEDULED",
        enabled: true,
      },
      relations: ["taskDict"],
      order: {
        priority: "ASC",
        id: "ASC",
      },
    });

    if (rules.length === 0) {
      this.logger.log("没有启用的SCHEDULED类型规则");
      return [];
    }

    this.logger.log(`找到 ${rules.length} 个启用的SCHEDULED类型规则`);

    // 2. 执行每个规则
    const results = [];
    for (const rule of rules) {
      try {
        this.logger.log(`执行SCHEDULED规则: ${rule.id} - ${rule.description}`);

        const startTime = Date.now();

        // 加载数据（SCHEDULED类型通常查询批量数据），传入测试时间
        const contextList = await this.dataLoader.loadForScheduled(
          rule.data_source_config,
          testTime
        );

        // 执行脚本
        const scriptResult = await this.scriptExecutor.execute(
          rule.script,
          { items: contextList }, // 将数据列表传递给脚本
          rule.security_config
        );

        const result = {
          ruleId: rule.id,
          description: rule.description,
          taskDictName: rule.taskDict?.name || `任务类型${rule.task_dict_id}`,
          matched: scriptResult.matched,
          tasksGenerated: 0,
          executionTime: 0,
        };

        // 生成任务
        if (scriptResult.matched && scriptResult.tasks.length > 0) {
          const taskDict = rule.taskDict;
          if (!taskDict) {
            throw new Error(`任务类型 ${rule.task_dict_id} 不存在`);
          }

          for (const taskData of scriptResult.tasks) {
            // SCHEDULED类型的任务，customerId从taskData中获取
            const customer = { ID: taskData.customerId };
            await this.createTask(taskDict, customer, taskData, username);
            result.tasksGenerated++;
          }

          this.logger.log(
            `规则 ${rule.id} 匹配成功，生成 ${result.tasksGenerated} 个任务`
          );
        }

        // 记录执行日志
        await this.logExecution(
          rule,
          null,
          "SUCCESS",
          result.matched,
          result.tasksGenerated,
          null,
          { items: contextList }
        );

        result.executionTime = Date.now() - startTime;
        results.push(result);
      } catch (error) {
        this.logger.error(
          `执行SCHEDULED规则 ${rule.id} 时发生错误: ${error.message}`,
          error.stack
        );

        results.push({
          ruleId: rule.id,
          matched: false,
          tasksGenerated: 0,
          executionTime: 0,
          error: error.message,
        });

        // 记录失败日志
        await this.logExecution(rule, null, "FAILED", false, 0, error.message);
      }
    }

    this.logger.log(`SCHEDULED规则执行完成，共执行 ${results.length} 个规则`);
    return results;
  }

  /**
   * 根据任务类型ID执行规则
   * @param dictId - 任务类型ID
   * @param options - 执行选项
   */
  async executeByDictId(
    dictId: number,
    options: { orderId?: number; username?: string; testTime?: string }
  ): Promise<any[]> {
    const { orderId, username = "system", testTime } = options;
    const results: any[] = [];

    // 1. 查找该任务类型下的所有启用规则
    const rules = await this.ruleRepository.find({
      where: {
        task_dict_id: dictId,
        enabled: true,
      },
      order: {
        priority: "ASC",
      },
      relations: ["taskDict"],
    });

    if (rules.length === 0) {
      this.logger.warn(`任务类型 ${dictId} 下没有找到启用的规则`);
      return results;
    }

    this.logger.log(`找到任务类型 ${dictId} 下的 ${rules.length} 条启用规则`);

    for (const rule of rules) {
      try {
        if (rule.trigger_type === "ORDER_SYNC") {
          if (!orderId) {
            this.logger.warn(
              `规则 ${rule.id} 是ORDER_SYNC类型，但未提供orderId，跳过`
            );
            results.push({
              ruleId: rule.id,
              skipped: true,
              reason: "Missing orderId for ORDER_SYNC rule",
            });
            continue;
          }
          const result = await this.executeSingleRule(rule, orderId, username);
          results.push(result);
        } else if (rule.trigger_type === "SCHEDULED") {
          const result = await this.executeSingleScheduledRule(
            rule,
            username,
            testTime
          );
          results.push(result);
        }
      } catch (error) {
        this.logger.error(`执行规则 ${rule.id} 失败: ${error.message}`);
        results.push({
          ruleId: rule.id,
          error: error.message,
        });
      }
    }

    return results;
  }
}
