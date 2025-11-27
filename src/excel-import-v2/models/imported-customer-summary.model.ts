/**
 * 导入批次中的客户摘要信息
 */
export interface ImportedCustomerSummary {
  readonly customerId: number;
  readonly customerName: string;
  readonly phone: string;
  readonly orderCode?: string;
  readonly orderTime?: string;
  readonly groupName?: string;
  readonly updated?: boolean;
}


