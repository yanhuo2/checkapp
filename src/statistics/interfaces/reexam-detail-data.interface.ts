/**
 * 复查情况明细数据接口
 */
export interface ReexamDetailData {
  id: number;
  staffName: string;
  customerName: string;
  customerPhone: string;
  followupDate: string;
  followupContent: string;
  taskType?: string; // 任务类型
  taskDescription?: string; // 任务描述
  customerCooperation?: number; // 客户配合度
  hasReexam: boolean;
  reexamDate?: string;
  daysSinceFollowup?: number;
  daysSinceLastOrder?: number; // 距离上次订单的天数
  orderId: number;
  customerId: number;
  // 随访前最近订单信息
  lastOrderId: number;
  lastOrderDate: string;
  lastOrderDatetime?: string;
  lastOrderAmount: number;
  lastOrderItems?: string;
  // 随访后订单信息
  reexamOrderId?: number;
  reexamOrderDate?: string;
  reexamOrderDatetime?: string;
  reexamOrderAmount?: number;
  reexamOrderItems?: string;
  // 随访完整时间
  followupDatetime?: string;
  // 收入统计
  revenueAfterFollowup?: number; // 随访后带来的收入
}

/**
 * 分页结果接口
 */
export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
