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
  hasReexam: boolean;
  reexamDate?: string;
  daysSinceFollowup?: number;
  orderId: number;
  customerId: number;
  // 原订单信息
  originalOrderId: number;
  originalOrderDate: string;
  originalOrderDatetime?: string;
  originalOrderAmount: number;
  originalOrderItems?: string;
  // 新订单信息
  reexamOrderId?: number;
  reexamOrderDate?: string;
  reexamOrderDatetime?: string;
  reexamOrderAmount?: number;
  reexamOrderItems?: string;
  // 随访完整时间
  followupDatetime?: string;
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
