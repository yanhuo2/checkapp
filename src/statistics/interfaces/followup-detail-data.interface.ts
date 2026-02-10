/**
 * 随访统计明细数据接口
 */
export interface FollowupDetailData {
  recordId: number;
  staffName: string;
  customerName: string;
  customerGender: string;
  customerPhone: string;
  contactResult: string;
  customerCooperation: number;
  orderAmount: number;
  followupContent: string;
  recordingUrl: string;
  callDuration: number;
  transcription: string;
  uploadedImagesCount: number;
  completeTime: string;
  taskType: string;
  taskStatus: string;
  taskStartTime: string;
  taskEndTime: string;
  taskDescription: string;
  customerId: number;
  taskId: number;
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
