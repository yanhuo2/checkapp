export class FollowupResponseDto {
  ID: number;
  customerId: number;
  dictId: number;
  followupRole: string;
  followupDate: string;
  content: string;
  nextFollowupDate: string;
  statusDictId: number;
  operatorAt: string;
  operatorBy: string;
  createTime: string;
  updateTime: string;
  
  // 扩展字段，用于前端展示
  customerName?: string;
  customerPhone?: string;
  followupTypeName?: string;
  statusName?: string;
} 