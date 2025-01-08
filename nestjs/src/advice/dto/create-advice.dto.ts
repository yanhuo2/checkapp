import { ApiProperty } from '@nestjs/swagger';

export class CreateAdviceDto {
  @ApiProperty({ description: '订单ID' })
  orderID: string;

  @ApiProperty({ description: '管理模块ID' })
  adviceModuleId: number;

  @ApiProperty({ description: '建议类型ID', required: false })
  adviceTypeId?: number;

  @ApiProperty({ description: '提示ID', required: false })
  promptId?: number;

  @ApiProperty({ description: '建议内容', required: false })
  adviceText?: string;

  @ApiProperty({ description: '分配用户ID' })
  assignUserId: number;

  @ApiProperty({ description: '建议用户ID' })
  adviceUserId: number;

  @ApiProperty({ description: '是否启用', required: false, default: 0 })
  enable?: number;

  @ApiProperty({ description: '是否AI创建', required: false, default: 0 })
  aiCreated?: number;
} 