/**
 * 订单同步操作类型
 */
export type OrderSyncAction = 'new' | 'updated' | 'unchanged' | 'force_updated';

/**
 * 订单同步数据接口
 */
export interface OrderSyncData {
  id: number;
  action: OrderSyncAction;
}

/**
 * 订单同步任务数据接口
 */
export interface OrderSyncJobData {
  orders: OrderSyncData[];
  api_id?: string;
}
