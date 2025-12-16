import { ImportedCustomerSummary } from "./imported-customer-summary.model";

/**
 * 会话中缓存的导入批次信息
 */
export interface ImportSessionBatch {
  readonly batchId: string;
  readonly createdAt: number;
  readonly customers: ImportedCustomerSummary[];
}


