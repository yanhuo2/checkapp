export interface AiRecheckRatioSummaryData {
  avgAiRatioPerOrder: number;
  avgManualRatioPerOrder: number;
  overallAiRatio: number;
  overallManualRatio: number;
  totalSummaryCount: number;
  totalAiRecheckCount: number;
  totalManualRecheckCount: number;
  totalRecheckCount: number;
}

export interface AiRecheckRatioDetailData {
  orderId: number;
  orderCode: string;
  customerId: number;
  customerName: string;
  orderTime: string;
  summaryCount: number;
  totalRecheckCount: number;
  aiRecheckCount: number;
  manualRecheckCount: number;
  aiRatio: number | null;
  manualRatio: number | null;
}

export interface AiRecheckRatioDetailPagination {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AiRecheckRatioDetailResult {
  list: AiRecheckRatioDetailData[];
  pagination: AiRecheckRatioDetailPagination;
}
