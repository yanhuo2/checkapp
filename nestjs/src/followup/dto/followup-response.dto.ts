export class FollowupResponseDto {
  ID: number;
  customerId: number;
  dictId: number;
  followupRole: string;
  roleId?: number;
  roleName?: string;
  staffId?: number;
  staffName?: string;
  followupDate: Date;
  content: string;
  nextFollowupDate: Date;
  statusDictId: number;
  operatorAt: Date;
  operatorBy: string;
  createTime: Date;
  updateTime: Date;
  
  // 扩展字段，用于前端展示
  customerName?: string;
  customerPhone?: string;
  followupTypeName?: string;
  statusName?: string;
} 