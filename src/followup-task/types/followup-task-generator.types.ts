/**
 * 随访任务生成器相关类型定义
 */

import { Order } from '../../order/entities/order.entity';
import { Customer } from '../../customer/entities/customer.entity';
import { Summary } from '../../summary/entities/summary.entity';
import { SystemConfig } from 'src/system-config/entities/system-config.entity';

/**
 * 随访任务Handler上下文
 */
export interface FollowupHandlerContext {
  /** 订单信息 */
  order: Order;
  /** 客户信息 */
  customer: Customer;
  /** 小结列表（阳性发现） */
  summaries: Summary[];
  /** 检查项目数量 */
  examCount: number;
  /** 是否已处理 */
  handled: boolean;
  /** 生成的任务类型编码 */
  taskTypeCode?: string;
  /** 生成的任务优先级 */
  priority?: string;
  /** 任务备注 */
  notes?: string;
  /** 医院配置 */
  hospitalConfig?: SystemConfig;
}

/**
 * 随访任务Handler接口
 */
export interface IFollowupTaskHandler {
  /** Handler名称 */
  readonly name: string;
  /** 处理优先级（越小越优先） */
  readonly sort: number;
  
  /**
   * 处理任务生成逻辑
   * @param context Handler上下文
   * @returns Promise<void>
   */
  process(context: FollowupHandlerContext): Promise<void>;
  
  /**
   * 判断是否满足处理条件
   * @param context Handler上下文
   * @returns Promise<boolean>
   */
  canHandle(context: FollowupHandlerContext): Promise<boolean>;
}

/**
 * 复查判断结果
 */
export interface ReviewCheckResult {
  /** 是否已复查 */
  hasReviewed: boolean;
  /** 复查订单ID（如果有） */
  reviewOrderId?: number;
  /** 复查时间（如果有） */
  reviewTime?: Date;
}

/**
 * 任务生成日志参数
 */
export interface TaskGenerateLogParams {
  /** 标题 */
  title: string;
  /** 数据量 */
  count: number;
  /** 状态 */
  status: 'completed' | 'cancelled' | 'failed';
  /** 操作人 */
  username: string;
  /** 备注 */
  mark?: string;
}
