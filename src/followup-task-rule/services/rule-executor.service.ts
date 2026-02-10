import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FollowupTaskRule } from "../entities/followup-task-rule.entity";
import { RuleExecutionLog } from "../entities/rule-execution-log.entity";
import { FollowupTask } from "../../followup-task/entities/followup-task.entity";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";
import { FollowupTaskSource } from "../../followup-task/entities/followup-task-source.entity";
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
    @InjectRepository(FollowupTaskSource)
    private readonly sourceRepository: Repository<FollowupTaskSource>,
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
            rule.data_source_config,
            rule.data_source_type || "CONFIG",
            rule.raw_sql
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
        rule.data_source_config,
        rule.data_source_type || "CONFIG",
        rule.raw_sql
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

      context.taskDict = rule.taskDict;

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
            // 查找已存在的任务 (不限类型，只要是同一客户同一时间段的任务)
            const existingTask =
              await this.deduplicationService.findAnyTaskByDate(
                context.customer.ID,
                taskData.startDateTime,
                taskData.endDateTime
              );

            if (existingTask) {
              // 0. 检查该任务是否已经包含了当前规则的来源（针对具体触发源查重）
              // 如果是ORDER_SYNC，我们需要区分不同订单触发的同一规则
              const triggerId = orderId || context?.order?.id || 0;
              const uniqueDescription = triggerId
                ? `[Order:${triggerId}] ${rule.description}`
                : rule.description;

              const existingSource = await this.sourceRepository.findOne({
                where: {
                  task_id: existingTask.id,
                  rule_id: rule.id,
                  description: uniqueDescription,
                },
              });

              if (existingSource) {
                this.logger.debug(
                  `规则 ${rule.id} (Trigger:${triggerId}) 已经合并到任务 ${existingTask.id} 中，跳过重复处理`
                );
                continue;
              }

              // 任务已存在且未合并过当前规则(或当前订单)，进入合并逻辑
              const existingPriority = existingTask.dict?.merge_priority || 0;
              const newPriority = taskDict.merge_priority || 0;

              this.logger.debug(
                `合并检查: Existing(ID=${existingTask.id}, Type=${existingTask.dict?.code}, Priority=${existingPriority}, Status=${existingTask.status}), New(Type=${taskDict.code}, Priority=${newPriority})`
              );

              // 🔧 特殊处理：如果现有任务已完成或已取消，不合并，跳过到创建新任务
              if (existingTask.status === 'completed' || existingTask.status === 'cancelled') {
                this.logger.log(
                  `现有任务 ${existingTask.id} 状态为 ${existingTask.status}，不合并，将创建新任务`
                );
                // 不执行合并，不 continue，让代码继续执行到创建新任务的部分
                // 注意：这里什么都不做，跳出 if (existingTask) 块
              } else {
                // 正常合并逻辑（任务状态为 pending 或 processing）
                // 逻辑分支 A: 升级任务 (新触发的任务更重要)
                if (newPriority > existingPriority) {
                  this.logger.log(
                    `升级任务: ID ${existingTask.id} 从 [${existingTask.dict?.name}] 升级为 [${taskDict.name}]`
                  );

                  // 更新主任务属性
                  existingTask.dict_id = taskDict.id; // 变更为更高级的类型
                  existingTask.dict = taskDict; // 内存中也更新以便后续逻辑使用
                  existingTask.priority =
                    taskData.priority || existingTask.priority;
                  existingTask.weight_score = taskDict.weight_score;

                  // 如果有图标颜色等属性，也可以在此更新
                } else {
                  this.logger.log(
                    `任务已存在且优先级更高或相等（Existing: ${existingPriority}, New: ${newPriority}），保持原任务类型，仅合并备注`
                  );
                  skippedCount++; // 统计上我们认为跳过了"新任务的创建"（虽然合并了）
                }

                // 公共逻辑: 合并备注（按优先级排序）
                if (taskData.notes) {
                  // 提取触发的订单号用于显示（优先使用 orderCode，回退到 numeric orderId）
                  const mergeTriggerCode =
                    context?.order?.orderCode || (orderId ? String(orderId) : 0);
                  const orderInfo = mergeTriggerCode
                    ? `订单号: ${mergeTriggerCode}`
                    : "";
                  
                  // 根据优先级设置边框颜色
                  const borderColor = this.getBorderColorByPriority(taskDict.merge_priority);
                  
                  let newNote = "";

                  // 使用HTML格式化备注，添加 data-priority 属性用于排序
                  if (rule.merge_config?.note_template) {
                    // 如果有自定义模板，尊重模板，但包裹在样式容器中
                    const content = rule.merge_config.note_template
                      .replace(/\${taskName}/g, taskDict.name)
                      .replace(/\${note}/g, taskData.notes);
                    newNote = `<div data-priority="${taskDict.merge_priority}" data-task-name="${taskDict.name}" style="margin-top:4px;padding:4px 8px;background:#f8f9fa;border-left:3px solid ${borderColor};border-radius:2px;font-size:13px;">
                      <div style="font-weight:bold;color:#495057;display:flex;justify-content:space-between;">
                        <span>${taskDict.name}</span>
                        <span style="font-weight:normal;color:#adb5bd;font-size:12px;">${orderInfo}</span>
                      </div>
                      <div style="margin-top:2px;color:#212529;">${content}</div>
                    </div>`;
                  } else {
                    // 默认紧凑样式
                    newNote = `<div data-priority="${taskDict.merge_priority}" data-task-name="${taskDict.name}" style="margin-top:4px;padding:4px 8px;background:#f8f9fa;border-left:3px solid ${borderColor};border-radius:2px;font-size:13px;">
                      <div style="font-weight:bold;color:#495057;display:flex;justify-content:space-between;">
                        <span>${taskDict.name}</span>
                        <span style="font-weight:normal;color:#adb5bd;font-size:12px;">${orderInfo}</span>
                      </div>
                      <div style="margin-top:2px;color:#212529;">${taskData.notes}</div>
                    </div>`;
                  }

                  // 合并备注并按优先级排序
                  existingTask.notes = this.mergeAndSortNotes(
                    existingTask.notes || "",
                    newNote,
                    taskDict.name,
                    orderInfo
                  );
                }

                // 保存主任务变更
                await this.taskRepository.save(existingTask);

                // 核心: 记录来源 (无论升级与否，都记录这个任务包含了这个新来源)
                await this.addSource(
                  existingTask.id,
                  rule,
                  taskDict,
                  uniqueDescription
                );

                result.tasksGenerated++; // 逻辑上算生成了一个(合并也算处理成功，用于规则统计)
                continue; // 处理下一个任务（如果有多个）
              } // 结束 else 块（任务未完成的合并逻辑）
            } // 结束 if (existingTask) 块
            
            // 如果任务已完成，代码会执行到这里，继续创建新任务
          } // 结束 if (taskData.startDateTime && taskData.endDateTime) 块

          // 3. 创建任务 (没有找到现有任务，创建新的)
          const newTask = await this.createTask(
            taskDict,
            context.customer,
            taskData,
            username,
            context
          );

          // 记录来源
          if (newTask) {
            const triggerId = orderId || context?.order?.id || 0;
            const uniqueDescription = triggerId
              ? `[Order:${triggerId}] ${rule.description}`
              : rule.description;
            await this.addSource(newTask.id, rule, taskDict, uniqueDescription);
            result.tasksGenerated++;
          }
        }

        // 根据跳过和生成情况，设置明确的提示
        if (skippedCount > 0) {
          result.reason = `部分任务合并到了现有高优先级任务中`;
          this.logger.log(
            `规则 ${rule.id} 执行完成，发生 ${skippedCount} 次合并`
          );
        } else {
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

      // 6. 更新最后执行时间
      if (result.tasksGenerated > 0) {
        await this.ruleRepository.update(rule.id, {
          last_executed_at: new Date(),
        });
      }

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
  ): Promise<FollowupTask> {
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

    // 如果有脚本返回的notes，应用统一的HTML样式
    let formattedNotes = "";
    if (taskData.notes) {
      // 提取订单ID用于显示（如果有context.order信息）
      const taskOrderCode = context?.order?.orderCode || 0;
      const orderInfo = taskOrderCode ? `订单号: ${taskOrderCode}` : "";
      // 根据优先级设置边框颜色
      const borderColor = this.getBorderColorByPriority(taskDict.merge_priority || 0);
      // 默认使用紧凑的HTML样式，添加 data-priority 属性
      formattedNotes = `<div data-priority="${taskDict.merge_priority || 0}" data-task-name="${taskDict.name}" style="margin-top:4px;padding:4px 8px;background:#f8f9fa;border-left:3px solid ${borderColor};border-radius:2px;font-size:13px;">
        <div style="font-weight:bold;color:#495057;display:flex;justify-content:space-between;">
          <span>${taskDict.name}</span>
          <span style="font-weight:normal;color:#adb5bd;font-size:12px;">${orderInfo}</span>
        </div>
        <div style="margin-top:2px;color:#212529;">${taskData.notes}</div>
      </div>`;
    }

    const task = this.taskRepository.create({
      dict_id: taskDict.id,
      customer_id: customer.ID,
      priority: taskData.priority || "normal",
      status: "pending",
      notes: formattedNotes,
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
    return task;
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
        rule.data_source_type || "CONFIG",
        rule.raw_sql,
        testTime
      );

      this.logger.log(`加载了 ${contextList.length} 条数据`);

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

      // 更新最后执行时间
      if (result.tasksGenerated > 0) {
        await this.ruleRepository.update(rule.id, {
          last_executed_at: new Date(),
        });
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
          rule.data_source_type || "CONFIG",
          rule.raw_sql,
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

        // 更新最后执行时间
        if (result.tasksGenerated > 0) {
          await this.ruleRepository.update(rule.id, {
            last_executed_at: new Date(),
          });
        }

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
   * 手动执行规则（用于 MANUAL 类型的规则）
   * @param ruleId - 规则ID
   * @param username - 执行用户
   * @param testTime - 测试时间（可选）
   */
  async executeManualRule(
    ruleId: number,
    username: string = "manual",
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
    this.logger.log(`手动执行规则: ${ruleId}${testTime ? `，测试时间: ${testTime}` : ""}`);

    const startTime = Date.now();

    try {
      // 加载规则
      const rule = await this.ruleRepository.findOne({
        where: { id: ruleId },
        relations: ["taskDict"],
      });

      if (!rule) {
        throw new Error(`规则 ${ruleId} 不存在`);
      }

      if (rule.trigger_type !== "MANUAL") {
        throw new Error(`规则 ${ruleId} 不是手动触发类型`);
      }

      // 加载数据
      const contextList = await this.dataLoader.loadForScheduled(
        rule.data_source_config,
        rule.data_source_type || "CONFIG",
        rule.raw_sql,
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
        executionTime: 0,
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
        this.logger.log(`规则 ${rule.id} 未匹配或无任务生成`);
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

      // 更新最后执行时间
      if (result.tasksGenerated > 0) {
        await this.ruleRepository.update(rule.id, {
          last_executed_at: new Date(),
        });
      }

      result.executionTime = Date.now() - startTime;
      return result;
    } catch (error) {
      this.logger.error(
        `手动执行规则 ${ruleId} 失败: ${error.message}`,
        error.stack
      );
      return {
        ruleId,
        description: "",
        matched: false,
        tasksGenerated: 0,
        executionTime: Date.now() - startTime,
        error: error.message,
      };
    }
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

  /**
   * 记录任务来源
   */
  private async addSource(
    taskId: number,
    rule: FollowupTaskRule,
    dict: FollowupTaskDict,
    desc: string
  ): Promise<void> {
    try {
      // 防止同一规则重复记录
      const existingSource = await this.sourceRepository.findOne({
        where: { task_id: taskId, rule_id: rule.id },
      });

      if (!existingSource) {
        const source = this.sourceRepository.create({
          task_id: taskId,
          rule_id: rule.id,
          trigger_type: rule.trigger_type,
          task_dict_code: dict.code,
          task_dict_name: dict.name,
          description: desc,
          create_time: new Date(),
        });
        await this.sourceRepository.save(source);
      }
    } catch (error) {
      this.logger.error(`记录任务来源失败: ${error.message}`);
    }
  }

  /**
   * 根据优先级获取边框颜色
   * @param priority 优先级数值
   * @returns 颜色代码
   */
  private getBorderColorByPriority(priority: number): string {
    if (priority >= 10) return '#dc3545'; // 红色 - 高优先级
    if (priority >= 5) return '#ffc107';  // 黄色 - 中优先级
    return '#0d6efd';                      // 蓝色 - 低优先级
  }

  /**
   * 合并备注并按优先级排序
   * @param existingNotes 现有备注HTML
   * @param newNote 新备注HTML
   * @param taskName 任务类型名称
   * @param orderInfo 订单信息
   * @returns 排序后的备注HTML
   */
  private mergeAndSortNotes(
    existingNotes: string,
    newNote: string,
    taskName: string,
    orderInfo: string
  ): string {
    try {
      // 提取所有备注块（包含 data-priority 属性的）
      const noteBlockRegex = /<div\s+data-priority="(\d+)"[^>]*>[\s\S]*?<\/div>\s*<\/div>/g;
      const blocks: Array<{ priority: number; html: string; taskName: string }> = [];
      
      // 解析现有备注
      let match;
      
      while ((match = noteBlockRegex.exec(existingNotes)) !== null) {
        const priority = parseInt(match[1], 10);
        const html = match[0];
        
        // 提取任务名称（用于去重）
        const taskNameMatch = html.match(/data-task-name="([^"]+)"/);
        const extractedTaskName = taskNameMatch ? taskNameMatch[1] : '';
        
        blocks.push({
          priority,
          html,
          taskName: extractedTaskName
        });
      }
      
      // 移除旧的相同任务类型的备注（防止重复）
      const filteredBlocks = blocks.filter(block => block.taskName !== taskName);
      
      // 提取新备注的优先级
      const newPriorityMatch = newNote.match(/data-priority="(\d+)"/);
      const newPriority = newPriorityMatch ? parseInt(newPriorityMatch[1], 10) : 0;
      
      // 添加新备注
      filteredBlocks.push({
        priority: newPriority,
        html: newNote,
        taskName
      });
      
      // 按优先级从高到低排序
      filteredBlocks.sort((a, b) => b.priority - a.priority);
      
      // 合并为HTML字符串
      return filteredBlocks.map(b => b.html).join('\n');
    } catch (err) {
      // 回退策略：如果解析失败，简单追加
      this.logger.warn(
        `解析和排序备注时发生错误，改为简单追加: ${err?.message || err}`
      );
      return existingNotes + '\n' + newNote;
    }
  }
}
