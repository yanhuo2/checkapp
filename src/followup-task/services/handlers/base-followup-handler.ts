import { Logger } from '@nestjs/common';
import { IFollowupTaskHandler, FollowupHandlerContext } from '../../types/followup-task-generator.types';

/**
 * 随访任务Handler基类
 * 提供公共方法和默认实现
 */
export abstract class BaseFollowupHandler implements IFollowupTaskHandler {
  protected readonly logger: Logger;

  abstract readonly name: string;
  abstract readonly sort: number;

  constructor() {
    this.logger = new Logger(this.constructor.name);
  }

  /**
   * 处理任务生成逻辑
   * @param context Handler上下文
   */
  async process(context: FollowupHandlerContext): Promise<void> {
    try {
      const canHandle = await this.canHandle(context);
      if (!canHandle) {
        return;
      }

      // 调用子类实现的具体处理逻辑
      await this.doProcess(context);
    } catch (error) {
      this.logger.error(
        `处理随访任务时发生错误: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 子类实现的具体处理逻辑
   * @param context Handler上下文
   */
  protected abstract doProcess(context: FollowupHandlerContext): Promise<void>;

  /**
   * 判断是否满足处理条件
   * @param context Handler上下文
   * @returns Promise<boolean>
   */
  abstract canHandle(context: FollowupHandlerContext): Promise<boolean>;

  /**
   * 标记任务已处理
   * @param context Handler上下文
   * @param taskTypeCode 任务类型编码
   * @param priority 优先级
   * @param notes 备注
   */
  protected markAsHandled(
    context: FollowupHandlerContext,
    taskTypeCode: string,
    priority: string = 'normal',
    notes: string = '',
  ): void {
    context.handled = true;
    context.taskTypeCode = taskTypeCode;
    context.priority = priority;
    context.notes = notes;
  }
}

